/**
 * Django in the sandbox.
 *
 * `unkernel` boots Alpine Linux in the page (Linux compiled to WebAssembly),
 * `apk add python3 py3-django` installs Python 3 and Django from the `.apk`
 * files served next to the kernel, and every run is a real `python3` process
 * inside that guest. The ORM, the queries, the transactions and the sqlite3
 * file are Django's own — nothing here emulates a `QuerySet`.
 *
 * The guest also receives a tiny project (`runner/project/`): the `shop` app
 * with its four models and its fixture rows. A drill imports `Book` by name
 * instead of declaring a schema, which is what the cheatsheet teaches and what the
 * harness reseeds before every example.
 *
 * Nothing is downloaded until `boot()` is called; the assets are cached by
 * `base.ts`, so a second visit boots without touching the network.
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

/** Where the drills run in the guest: the project and the harness live here. */
const DRILLS = '/tmp/drills';
/** The importable root: `shop` is a package below it. */
const PROJECT = `${DRILLS}/project`;
/** The one host the guest may reach, answered from the site's static files. */
const REPO_HOST = 'dl-cdn.alpinelinux.org';
/**
 * A run is killed after this long. Django's own import is paid once per
 * session, so this only has to cover the drill's own work; the guest itself is
 * slower than the machine this was measured on.
 */
const RUN_TIMEOUT_MS = 20_000;

/**
 * The fixture project, written into the guest at boot: the `shop` package, its
 * models and the rows every drill starts from. `?raw` keeps them real Python
 * files the reader and `verify:django` can both open.
 */
const projectFiles: Record<string, string> = import.meta.glob('./project/**/*.py', {
	query: '?raw',
	import: 'default',
	eager: true
});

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
 * Boot the guest and install Python 3 + Django, once per page. Concurrent
 * callers share the same promise, so a page that mounts two components does not
 * boot two guests.
 */
export async function boot(): Promise<{ version: string; prelude: string }> {
	if (booted) return booted;
	booted = start();
	try {
		return await booted;
	} catch (error) {
		booted = null;
		throw error;
	}
}

async function start(): Promise<{ version: string; prelude: string }> {
	const manifest = await getManifest();
	report({ stage: 'download', loaded: 0, total: totalBytes(manifest, packages) });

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
		vm.stop({ code: 1, reason: 'django install failed' });
		throw new RuntimeFailure('install', install.stderr || install.stdout);
	}

	const prelude = await vm.exec('python3', [`${DRILLS}/harness.py`, '--prelude'], {
		cwd: PROJECT,
		user: 'root',
		timeout: 30_000,
		encoding: 'utf8'
	});

	guest = vm;
	// The harness is spawned once, here: `django.setup()` and the schema are what
	// a run used to pay, and from now on the first drill pays them too.
	session = new DrillSession(
		vm,
		// The interpreter, then the file: a served run starts the same command
		// the one-shot mode does, so both modes see the same harness.
		{ file: 'python3', args: [`${DRILLS}/harness.py`, '--serve'], cwd: PROJECT },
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
 * Runs once per boot: point apk at the routed HTTP mirror, install Python and
 * Django, write the project and the harness the drills read, and report the
 * Django version the UI shows.
 */
function installScript(): string {
	const lines = [
		'set -e',
		// apk uses https; the route can only answer plain HTTP.
		// The track's own repositories, served by the site: plain HTTP, no proxy.
		writeFile('/etc/apk/repositories', `${apkRepositoryUrls(packages).join('\n')}\n`),
		'apk add -q --no-progress python3 py3-django',
		`mkdir -p ${quote(DRILLS)}`
	];
	for (const [path, content] of Object.entries(projectFiles)) {
		const target = `${PROJECT}/${path.replace(/^\.\/project\//, '')}`;
		const dir = target.slice(0, target.lastIndexOf('/'));
		lines.push(`mkdir -p ${quote(dir)}`, writeFile(target, content));
	}
	lines.push(
		writeFile(`${DRILLS}/harness.py`, harnessSource),
		`python3 -c 'import django; print("Django", django.get_version())'`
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
			cwd: PROJECT,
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
 * Run what the sandbox editor holds: the harness builds the database, then
 * executes the source with the prelude loaded, like `python3 -` would.
 */
export async function runFree(source: string, timeout = RUN_TIMEOUT_MS): Promise<ExecOutput> {
	return exec([`${DRILLS}/harness.py`, '--free'], source, timeout);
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
const djangoRuntime: RuntimeModule = { onProgress, boot, runFree, runDrill, stop };
export default djangoRuntime;
