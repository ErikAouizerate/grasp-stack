/**
 * The Python interpreter of the sandbox.
 *
 * `unkernel` boots Alpine Linux in the page (Linux compiled to WebAssembly),
 * `apk add python3` installs Python 3 from the `.apk` files served next to the
 * kernel, and every run is a real `python3` process inside that guest. No
 * server, no emulated Python: the interpreter, the standard library and the
 * filesystem are Linux's own.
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
import { DrillSession } from '../../../runtime/session.ts';
import {
	RuntimeFailure,
	type DrillReport,
	type ExecOutput,
	type RuntimeModule,
	type RuntimeProgress
} from '../../../runtime/types.ts';
import type { Example } from '../../../types.ts';
import fixtures from './fixtures.json';
import harnessSource from './harness.py?raw';
import packages from './packages.json';

/**
 * The vendored SDK (`runtime/vendor/unkernel/web.mjs`) is a copy of the pinned
 * `unkernel` package, so its own types describe the copy exactly. The specifier
 * is a runtime URL, which TypeScript cannot resolve: the cast is the whole
 * declaration.
 */
type Sdk = typeof import('unkernel/web');
type Guest = Awaited<ReturnType<Sdk['createKernel']>>;

/** Where the drills run in the guest: the fixtures and the harness live here. */
const DRILLS = '/tmp/drills';
/** The one host the guest may reach, answered from the site's static files. */
const REPO_HOST = 'dl-cdn.alpinelinux.org';
/**
 * A run is killed after this long, and the same deadline covers the session's
 * opening handshake. Longer than every other track's 15 s because that
 * handshake imports numpy and pandas — about 10 s in the guest, once — and
 * because the session's first run of a theme still pays whatever else its
 * `setup` imports for the first time. After that, a run only pays its own work.
 */
const RUN_TIMEOUT_MS = 40_000;

let guest: Guest | null = null;
/** The harness process kept warm in the guest: one request per line. */
let session: DrillSession | null = null;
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
 * Boot the guest and install Python 3, once per page. Concurrent callers share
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
		vm.stop({ code: 1, reason: 'python install failed' });
		throw new RuntimeFailure('install', install.stderr || install.stdout);
	}

	const prelude = await vm.exec('python3', [`${DRILLS}/harness.py`, '--prelude'], {
		cwd: DRILLS,
		user: 'root',
		timeout: 30_000,
		encoding: 'utf8'
	});

	guest = vm;
	// The harness is spawned once, here: the interpreter's start-up, the module
	// cache and the heavy imports `--serve` warms are what every run used to pay
	// again, and from now on only the session's first run pays them.
	session = new DrillSession(
		vm,
		// The interpreter, then the file: a served run starts the same command
		// the one-shot mode does, so both modes see the same harness.
		{ file: 'python3', args: [`${DRILLS}/harness.py`, '--serve'], cwd: DRILLS },
		RUN_TIMEOUT_MS
	);
	await session.open();

	report({ stage: 'install', file: undefined, loaded: progress.total });
	return {
		version: install.stdout.trim().split('\n').pop() ?? '',
		prelude: prelude.stdout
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

function toBase64(text: string): string {
	const bytes = new TextEncoder().encode(text);
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}

function quote(text: string): string {
	return `'${text.replaceAll("'", `'\\''`)}'`;
}

function writeFile(path: string, content: string): string {
	return `printf %s ${quote(toBase64(content))} | base64 -d > ${quote(path)}`;
}

/**
 * Runs once per boot: point apk at the routed HTTP mirror, install Python,
 * write the harness and the fixtures the drills read from their working
 * directory, and report the interpreter's version.
 */
function installScript(): string {
	const lines = [
		'set -e',
		// apk uses https; the route can only answer plain HTTP.
		// The track's own repositories, served by the site: plain HTTP, no proxy.
		writeFile('/etc/apk/repositories', `${apkRepositoryUrls(packages).join('\n')}\n`),
		'apk add -q --no-progress python3 py3-numpy py3-pandas',
		`mkdir -p ${quote(DRILLS)}`
	];
	for (const [path, content] of Object.entries(fixtures as Record<string, string | null>)) {
		const target = `${DRILLS}/${path}`;
		lines.push(content === null ? `mkdir -p ${quote(target)}` : writeFile(target, content));
	}
	lines.push(
		writeFile(`${DRILLS}/harness.py`, harnessSource),
		// The session spawns the harness itself, where every other run handed the
		// file to `python3` as an argument: its shebang needs the executable bit.
		'python3 -V'
	);
	return lines.join('\n');
}

async function exec(args: string[], input: string, timeout: number): Promise<ExecOutput> {
	const vm = await ready();
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeout);
	const started = performance.now();
	try {
		const result: ExecResult<string> = await vm.exec('python3', args, {
			cwd: DRILLS,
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

/** Run a free-form script: what `python3 -` does in a terminal. */
export async function runFree(source: string, timeout = RUN_TIMEOUT_MS): Promise<ExecOutput> {
	return exec(['-'], source, timeout);
}

/**
 * Run a drill's examples against a candidate source, through the warm harness.
 */
export async function runDrill(solution: string, examples: Example[]): Promise<DrillReport> {
	await ready();
	if (!session) throw new RuntimeFailure('unknown', 'harness missing after boot');
	const started = performance.now();
	const report = (await session.run({ solution, examples })) as Omit<
		DrillReport,
		'ms' | 'exitCode' | 'stderr'
	>;
	// A session has no exit status to report: its process outlives the run.
	return { ...report, ms: Math.round(performance.now() - started), exitCode: null, stderr: '' };
}

/** Release the 1 GiB guest when the user switches to another track's runtime. */
export function stop(): void {
	session?.kill();
	session = null;
	guest?.stop({ code: 0, reason: 'track switched' });
	guest = null;
	booted = null;
}

/** The module the track registry loads: one object, no default export. */
const pythonRuntime: RuntimeModule = { onProgress, boot, runFree, runDrill, stop };
export default pythonRuntime;
