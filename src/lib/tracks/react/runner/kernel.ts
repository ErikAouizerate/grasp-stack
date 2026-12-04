/**
 * The React interpreter of the sandbox.
 *
 * `unkernel` boots Alpine Linux in the page, `apk add nodejs` installs Node from
 * the `.apk` files served next to the kernel, and every run is a real `node`
 * process inside that guest. React is not an apk: the site serves the tree
 * `prepare:runtime` built from the track's committed lockfile (see
 * `runner/npm.json`), the guest downloads it from the same routed mirror apk
 * uses, and unpacks it at /tmp/app/node_modules. Nothing is emulated: the
 * packages are the registry's own files, and React DOM renders into a real
 * document (jsdom), not a fake one.
 *
 * The guest and the pinned `nodejs` packages are the `javascript` track's, so a
 * reader who visited it downloads only the 5.5 MB of the React tree.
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
	type ExecOutput,
	type RuntimeModule,
	type RuntimeProgress
} from '../../../runtime/types.ts';
import { DrillSession } from '../../../runtime/session.ts';
import type { Example } from '../../../types.ts';
import harnessSource from './harness.mjs?raw';
import npm from './npm.json';
import packages from './packages.json';

/**
 * The vendored SDK (`runtime/vendor/unkernel/web.mjs`) is a copy of the pinned
 * `unkernel` package, so its own types describe the copy exactly. The specifier
 * is a runtime URL, which TypeScript cannot resolve: the cast is the whole
 * declaration.
 */
type Sdk = typeof import('unkernel/web');
type Guest = Awaited<ReturnType<Sdk['createKernel']>>;

/** The project root in the guest: node_modules, the harness, and each run. */
const APP = '/tmp/app';
/** The one host the guest may reach, answered from the site's static files. */
const REPO_HOST = 'dl-cdn.alpinelinux.org';
/** A drill may wait on a timer: the wall clock separates slow from hung. */
const RUN_TIMEOUT_MS = 20_000;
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
 * Boot the guest, install Node, unpack the React tree, once per page.
 * Concurrent callers share the same boot; a failed boot is forgotten so a retry
 * can start over.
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
	// subset, and the progress window needs that subset's total — the npm tree
	// included, since it is the part the apks do not cover.
	const total = totalBytes(manifest, packages, [npm.file]);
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
		await fetchAsset(manifest, 'unkernel.wasm.gz', (bytes) => count(bytes, 'noyau Linux'))
	);

	report({ stage: 'boot', file: 'image Alpine' });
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
		timeout: 300_000,
		encoding: 'utf8'
	});
	if (install.exitCode !== 0) {
		vm.stop({ code: 1, reason: 'react install failed' });
		throw new RuntimeFailure('install', install.stderr || install.stdout);
	}

	const prelude = await vm.exec('node', [`${APP}/harness.mjs`, '--prelude'], {
		cwd: APP,
		user: 'root',
		timeout: 30_000,
		encoding: 'utf8'
	});

	guest = vm;
	// Spawned once, here: node, jsdom and the React packages are what a run used
	// to pay over and over.
	session = new DrillSession(
		vm,
		// The interpreter, then the file: a served run starts the same command
		// the one-shot mode does, so both modes see the same harness.
		{ file: 'node', args: [`${APP}/harness.mjs`, '--serve'], cwd: APP },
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

/** apk's and wget's requests, answered with the site's copy of the assets: no proxy. */
async function servePackages(manifest: RuntimeManifest, request: Request): Promise<Response> {
	const path = new URL(request.url).pathname;
	// A dev server sends *.gz with Content-Encoding: gzip, which would hand the
	// guest the decompressed file: every compressed asset is stored with a .bin
	// suffix, the npm tree included (see runner/npm.json).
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
 * The download the guest makes with node itself: `fetch` is part of Node 24, and
 * it goes through the same routed network apk uses. A shell `wget` is tried
 * first because it streams, this is the fallback when the applet is absent.
 */
const FETCH_DEPS = [
	"import { writeFileSync } from 'node:fs';",
	`const response = await fetch(process.argv[2]);`,
	"if (!response.ok) throw new Error('npm tree: ' + response.status);",
	'writeFileSync(process.argv[3], Buffer.from(await response.arrayBuffer()));'
].join('\n');

/**
 * Runs once per boot: point apk at the routed HTTP mirror, install Node, write
 * the drill harness where the runs read it from, unpack the React tree, and
 * report the engine versions (the tree is probed, and a broken one fails the
 * boot).
 */
function installScript(): string {
	const url = `http://${REPO_HOST}/${npm.file}`;
	return [
		'set -e',
		// apk uses https; the route can only answer plain HTTP.
		// The track's own repositories, served by the site: plain HTTP, no proxy.
		writeFile('/etc/apk/repositories', `${apkRepositoryUrls(packages).join('\n')}\n`),
		'apk add -q --no-progress nodejs',
		`mkdir -p ${quote(APP)}`,
		writeFile(`${APP}/fetch-deps.mjs`, FETCH_DEPS),
		writeFile(`${APP}/harness.mjs`, harnessSource),
		// The tree is one tarball with `node_modules/` at its root.
		`wget -q -O ${APP}/deps.tgz ${quote(url)} || node ${APP}/fetch-deps.mjs ${quote(url)} ${APP}/deps.tgz`,
		`tar -xzf ${APP}/deps.tgz -C ${APP}`,
		`rm -f ${APP}/deps.tgz`,
		`cd ${APP} && node -e "console.log('React ' + require('react/package.json').version)"`,
		'node -v'
	].join('\n');
}

async function exec(args: string[], input: string, timeout: number): Promise<ExecOutput> {
	const vm = await ready();
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeout);
	const started = performance.now();
	try {
		const result: ExecResult<string> = await vm.exec('node', args, {
			cwd: APP,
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
 * Run a free-form script: the editor holds a whole module, and the harness runs
 * it with the same in-scope surface as a drill (`h`, the hooks, `mount`, a real
 * DOM), then prints what the page printed. A module fed on stdin would not
 * resolve `import 'react'`, which is why the harness writes it inside the tree.
 */
export async function runFree(source: string, timeout = RUN_TIMEOUT_MS): Promise<ExecOutput> {
	return exec([`${APP}/harness.mjs`, '--free'], source, timeout);
}

/** Run a drill's examples against a candidate source, through the warm harness. */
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
const reactRuntime: RuntimeModule = { onProgress, boot, runFree, runDrill, stop };
export default reactRuntime;
