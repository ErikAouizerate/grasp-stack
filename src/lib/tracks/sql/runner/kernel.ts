/**
 * The SQL engine of the sandbox.
 *
 * `unkernel` boots Alpine Linux in the page (Linux compiled to WebAssembly),
 * `apk add sqlite` installs the real `sqlite3` command-line tool from the .apk
 * file served next to the kernel, and every run is a real `sqlite3` process
 * inside that guest. No server, no emulated SQL: the engine is SQLite's own,
 * the same version as the one that will read your query in production.
 *
 * The toolchain emits no JSON, so the grading happens here rather than in the
 * guest: each example is one `sqlite3` invocation against a fresh in-memory
 * database, and the result is compared with what the drill expects.
 *
 * Nothing here is downloaded until `boot()` is called, which the track layout
 * does when the user enters the track. The assets are cached by `base.ts`, so a
 * second visit boots without touching the network.
 */
import type { ExecResult } from 'unkernel/web';
import {
	fetchAsset,
	apkRepositoryUrls,
	getManifest,
	totalBytes,
	versionedUrl,
	type RuntimeManifest
} from '../../../runtime/base.ts';
import {
	RuntimeFailure,
	type DrillReport,
	type DrillVerdict,
	type ExecOutput,
	type RuntimeModule,
	type RuntimeProgress
} from '../../../runtime/types.ts';
import type { Example } from '../../../types.ts';
import packages from './packages.json';
import { DATA_MARKER } from './marker.ts';

/**
 * The vendored SDK (`runtime/vendor/unkernel/web.mjs`) is a copy of the pinned
 * `unkernel` package, so its own types describe the copy exactly. The specifier
 * is a runtime URL, which TypeScript cannot resolve: the cast is the whole
 * declaration.
 */
type Sdk = typeof import('unkernel/web');
type Guest = Awaited<ReturnType<Sdk['createKernel']>>;

/** The one host the guest may reach, answered from the site's static files. */
const REPO_HOST = 'dl-cdn.alpinelinux.org';
const RUN_TIMEOUT_MS = 15_000;

/**
 * NULL prints as `NULL`, not as an empty field: otherwise `NULL` and `''` are
 * the same row, and a drill cannot tell them apart.
 */
const NULLS = '.nullvalue NULL';

let guest: Guest | null = null;
let booted: Promise<{ version: string; prelude: string }> | null = null;

let progress: RuntimeProgress = { stage: 'support', loaded: 0, total: 0 };
const listeners = new Set<(progress: RuntimeProgress) => void>();

function report(patch: Partial<RuntimeProgress>): void {
	progress = { ...progress, ...patch };
	for (const listener of listeners) listener(progress);
}

/** Bytes are counted monotonically, from the network or from the cache. */
function count(bytes: number, file?: string): void {
	report({ loaded: progress.loaded + bytes, ...(file ? { file } : {}) });
}

export function onProgress(listener: (progress: RuntimeProgress) => void): () => void {
	listeners.add(listener);
	listener(progress);
	return () => {
		listeners.delete(listener);
	};
}

/**
 * Boot the guest and install SQLite, once per page. Concurrent callers share
 * the same boot; a failed boot is forgotten so a retry can start over.
 */
export function boot(): Promise<{ version: string; prelude: string }> {
	if (!booted) {
		booted = run().catch((error) => {
			booted = null;
			guest = null;
			throw error;
		});
	}
	return booted;
}

async function run(): Promise<{ version: string; prelude: string }> {
	const manifest = await getManifest();
	// The manifest lists every track's packages: a first visit transfers a
	// subset of it, and that is what the progress window must show.
	const total = totalBytes(manifest, packages);
	report({ stage: 'download', loaded: 0, total, file: undefined });

	const sdk = (await import(
		/* @vite-ignore */ versionedUrl(manifest, 'vendor/unkernel/web.mjs')
	)) as Sdk;

	report({ stage: 'support', file: undefined });
	const support = await sdk.checkSupport();
	if (!support.ok) {
		throw new RuntimeFailure('unsupported', support.problems.join(', '));
	}

	const kernel = await gunzip(
		await fetchAsset(manifest, 'unkernel.wasm.gz', (bytes) => count(bytes, 'unkernel.wasm.gz'))
	);

	report({ stage: 'boot', file: 'alpine.erofs' });
	count(manifest.files['alpine.erofs'] ?? 0);
	const vm = await sdk.createKernel({
		kernel,
		distro: versionedUrl(manifest, 'alpine.erofs'),
		net: sdk.fetchRoutes(undefined, { [REPO_HOST]: (request) => servePackages(manifest, request) }),
		memoryMiB: 1024,
		log: (message) => console.debug('[unkernel]', message)
	});

	report({ stage: 'install', file: undefined });
	const install = await vm.exec('/bin/sh', ['-c', installScript()], {
		user: 'root',
		timeout: 180_000,
		encoding: 'utf8'
	});
	if (install.exitCode !== 0) {
		vm.stop({ code: 1, reason: 'sqlite install failed' });
		throw new RuntimeFailure('install', install.stderr || install.stdout);
	}

	guest = vm;
	report({ stage: 'install', file: undefined, loaded: progress.total });
	return {
		version: install.stdout.trim().split('\n').pop() ?? '',
		// SQLite imports nothing: the interface is the language itself.
		prelude: ''
	};
}

/**
 * The kernel is served gzipped (4.8 MB instead of 12.8 MB). A dev server may
 * also have undone the compression already, so the magic bytes decide, not a
 * header.
 */
async function gunzip(bytes: ArrayBuffer): Promise<ArrayBuffer> {
	const head = new Uint8Array(bytes, 0, 2);
	if (head[0] !== 0x1f || head[1] !== 0x8b) return bytes;
	if (typeof DecompressionStream !== 'function') {
		throw new RuntimeFailure('unsupported', 'DecompressionStream');
	}
	const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
	return new Response(stream).arrayBuffer();
}

/** apk's requests, answered with the site's copy of the packages: no proxy. */
async function servePackages(manifest: RuntimeManifest, request: Request): Promise<Response> {
	const path = new URL(request.url).pathname;
	// A dev server sends *.gz with Content-Encoding: gzip, which would hand the
	// guest the decompressed tar: the index is stored with a .bin suffix.
	const local = path.endsWith('.gz') ? `${path}.bin` : path;
	const bytes = await fetchAsset(manifest, local.replace(/^\/+/, ''), (size) =>
		count(size, local.split('/').pop())
	);
	return new Response(bytes);
}

/**
 * Runs once per boot: point apk at the routed HTTP mirror and install the
 * engine, then report its version.
 */
function installScript(): string {
	return [
		'set -e',
		// apk uses https; the route can only answer plain HTTP.
		// The track's own repositories, served by the site: plain HTTP, no proxy.
		writeFile('/etc/apk/repositories', `${apkRepositoryUrls(packages).join('\n')}\n`),
		'apk add -q --no-progress sqlite',
		'sqlite3 --version'
	].join('\n');
}

async function exec(input: string, timeout: number): Promise<ExecOutput> {
	const vm = await ready();
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeout);
	const started = performance.now();
	try {
		const result: ExecResult<string> = await vm.exec('sqlite3', ['-batch', ':memory:'], {
			cwd: '/tmp',
			user: 'root',
			input,
			signal: controller.signal,
			maxBuffer: 8 << 20,
			encoding: 'utf8'
		});
		return {
			stdout: result.stdout,
			stderr: result.stderr,
			exitCode: result.exitCode,
			ms: Math.round(performance.now() - started)
		};
	} catch (error) {
		if (controller.signal.aborted) {
			throw new RuntimeFailure('timeout', String(timeout / 1000), { cause: error });
		}
		throw error;
	} finally {
		clearTimeout(timer);
	}
}

async function ready(): Promise<Guest> {
	await boot();
	if (!guest) throw new RuntimeFailure('unknown', 'guest missing after boot');
	return guest;
}

/**
 * Run a free-form script. The box mode is the readable one for a page, and a
 * script that sets its own `.mode` still wins: dot commands run in order.
 */
export async function runFree(source: string, timeout = RUN_TIMEOUT_MS): Promise<ExecOutput> {
	return exec(`.headers on\n.mode box\n${source}`, timeout);
}

/** Trailing spaces and blank lines are not part of a row. */
const normalize = (text: string): string =>
	text
		.split('\n')
		.map((line) => line.trimEnd())
		.join('\n')
		.trim();

/**
 * One example's verdict. `-- <note>` as the expected value means "look at the
 * result, no verdict" (a manual), and `error: …` means the script must fail with
 * that message.
 */
function grade(got: string, expected: string): DrillVerdict['status'] {
	const want = normalize(expected);
	if (want.startsWith('--')) return 'manual';
	return normalize(got) === want ? 'pass' : 'fail';
}

/**
 * Insert an example's `setup` where it belongs: after the tables the script
 * declares, before the query it runs (see `marker.ts`). A script without the
 * marker has no declaration to keep, so the setup goes first.
 */
function withSetup(source: string, setup: string): string {
	if (!setup) return source;
	const at = source.indexOf(DATA_MARKER);
	if (at < 0) return `${setup}\n${source}`;
	const cut = at + DATA_MARKER.length;
	return `${source.slice(0, cut)}\n${setup}${source.slice(cut)}`;
}

/**
 * Run a drill's examples against a candidate script.
 *
 * An example is `[setup, expected]`: `setup` is the SQL that puts the tables in
 * the state this case is about (usually an INSERT that adds the row which flips
 * the answer), and `expected` is the output `sqlite3` must print, `|`-separated,
 * in the order the query returns its rows.
 */
export async function runDrill(
	source: string,
	examples: Example[],
	timeout = RUN_TIMEOUT_MS
): Promise<DrillReport> {
	const started = performance.now();
	const results: DrillVerdict[] = [];
	let stderr = '';
	let exitCode: number | null = 0;

	for (const [setup, expected] of examples) {
		const run = await exec([NULLS, withSetup(source, setup)].filter(Boolean).join('\n'), timeout);
		stderr += run.stderr;
		exitCode = run.exitCode;
		const got = run.exitCode === 0 ? normalize(run.stdout) : `error: ${normalize(run.stderr)}`;
		results.push({ status: grade(got, expected), got, expected });
	}

	return {
		ms: Math.round(performance.now() - started),
		exitCode,
		stderr,
		stage: 'ok',
		// Nothing is printed on the side: the rows are already in `results`.
		output: '',
		results
	};
}

/** Release the 1 GiB guest when the user switches to another track's runtime. */
export function stop(): void {
	guest?.stop({ code: 0, reason: 'track switched' });
	guest = null;
	booted = null;
}

/** The module the track registry loads: one object, no default export. */
const sqlRuntime: RuntimeModule = { onProgress, boot, runFree, runDrill, stop };
export default sqlRuntime;
