/**
 * The Go interpreter of the sandbox.
 *
 * `unkernel` boots Alpine Linux in the page (Linux compiled to WebAssembly),
 * `apk add go` installs the real toolchain from the `.apk` files served next to
 * the kernel, and every run is `go build` + the compiled binary inside that
 * guest. Nothing is emulated but the CPU: the compiler, the runtime and the
 * standard library are Go's own.
 *
 * Go has no REPL and no `eval`, so a drill is compiled: the harness writes one
 * program — the answer inside its signature, then a `main` that runs one
 * example — and runs it once per example. A cold build takes about five minutes
 * in the guest, so the site ships the build cache the toolchain would have
 * produced (`runner/warm.json`, published and sha256-pinned): a
 * drill compiles in about three seconds.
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
import type { Example } from '../../../types.ts';
import harnessSource from './harness.go?raw';
import packages from './packages.json';
import warm from './warm.json';

/**
 * The vendored SDK (`runtime/vendor/unkernel/web.mjs`) is a copy of the pinned
 * `unkernel` package, so its own types describe the copy exactly. The specifier
 * is a runtime URL, which TypeScript cannot resolve: the cast is the whole
 * declaration.
 */
type Sdk = typeof import('unkernel/web');
type Guest = Awaited<ReturnType<Sdk['createKernel']>>;

/** Where the drills run in the guest: the harness and its work directory. */
const DRILLS = '/tmp/drills';
/** The build cache the site ships, extracted before the first compile. */
const CACHE = warm.cache;
/** The one host the guest may reach, answered from the site's static files. */
const REPO_HOST = 'dl-cdn.alpinelinux.org';
/** Where the shipped cache is mounted for the install script to unpack. */
const SEED_MOUNT = '/mnt/seed';
/** `go build` of one drill is ~3 s warm; the whole run has room for two. */
const RUN_TIMEOUT_MS = 40_000;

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
 * Boot the guest, install the toolchain, its packages and the build cache, once
 * per page. Concurrent callers share the same boot; a failed boot is forgotten
 * so a retry can start over.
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
	// The manifest lists every track's assets: a first visit transfers the
	// host's files, Go's packages and the shipped build cache.
	const total = totalBytes(manifest, packages) + (manifest.files[warm.file] ?? 0);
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
	// The cache travels as an archive the guest unpacks itself: 8 MB of tarball
	// instead of a hundred thousand small files.
	const cache = await fetchAsset(manifest, warm.file, (bytes) => count(bytes, 'cache de build Go'));

	report({ stage: 'boot', file: 'image Alpine' });
	count(manifest.files['alpine.erofs'] ?? 0);
	const vm = await sdk.createKernel({
		kernel,
		distro: versionedUrl(manifest, 'alpine.erofs'),
		net: sdk.fetchRoutes(undefined, { [REPO_HOST]: (request) => servePackages(manifest, request) }),
		mounts: {
			[SEED_MOUNT]: {
				fs: new sdk.MemoryFs({ 'gocache.tar.gz': new Uint8Array(cache) }),
				readOnly: true
			}
		},
		// The toolchain is 347 MB installed, plus the cache and the work directory.
		memoryMiB: 2048,
		log: (message) => console.debug('[unkernel]', message)
	});

	report({ stage: 'install', file: undefined });
	const install = await vm.exec('/bin/sh', ['-c', installScript()], {
		user: 'root',
		timeout: 300_000,
		encoding: 'utf8'
	});
	if (install.exitCode !== 0) {
		vm.stop({ code: 1, reason: 'go install failed' });
		throw new RuntimeFailure('install', install.stderr || install.stdout);
	}

	const prelude = await vm.exec(`${DRILLS}/harness`, ['--prelude'], {
		cwd: DRILLS,
		user: 'root',
		timeout: 30_000,
		encoding: 'utf8'
	});

	guest = vm;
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
 * Runs once per boot: point apk at the routed HTTP mirror, install the Go
 * toolchain, unpack the shipped build cache, compile the drill harness once and
 * report the toolchain version.
 */
function installScript(): string {
	return [
		'set -e',
		// apk uses https; the route can only answer plain HTTP.
		// The track's own repositories, served by the site: plain HTTP, no proxy.
		writeFile('/etc/apk/repositories', `${apkRepositoryUrls(packages).join('\n')}\n`),
		// The package the seed's recipe installs as well: one name, one place.
		`apk add -q --no-progress ${warm.add}`,
		`mkdir -p ${quote(DRILLS)} /tmp/run`,
		// The cache is what makes a drill compile in seconds instead of minutes:
		// it is the content the toolchain would have written itself.
		`tar xzf ${SEED_MOUNT}/gocache.tar.gz -C /tmp`,
		writeFile(`${DRILLS}/harness.go`, harnessSource),
		`cd ${quote(DRILLS)} && GOCACHE=${CACHE} CGO_ENABLED=0 go build -o ${quote(DRILLS)}/harness harness.go`,
		'go version'
	].join('\n');
}

async function exec(
	program: string,
	args: string[],
	input: string,
	timeout: number
): Promise<ExecOutput> {
	const vm = await ready();
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeout);
	const started = performance.now();
	try {
		const result: ExecResult<string> = await vm.exec(program, args, {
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

/**
 * Run a free-form program: the source is a whole file, `package main` included,
 * written to disk and run by `go run`.
 */
export async function runFree(source: string, timeout = RUN_TIMEOUT_MS): Promise<ExecOutput> {
	const script = [
		'cat > /tmp/run/main.go',
		'cd /tmp/run',
		`GOCACHE=${CACHE} CGO_ENABLED=0 go run main.go`
	].join('\n');
	return exec('/bin/sh', ['-c', script], source, timeout);
}

/** Run a drill's examples against a candidate source, with the shared harness. */
export async function runDrill(
	solution: string,
	examples: Example[],
	timeout = RUN_TIMEOUT_MS
): Promise<DrillReport> {
	const { stdout, stderr, exitCode, ms } = await exec(
		`${DRILLS}/harness`,
		[],
		JSON.stringify({ solution, examples }),
		timeout
	);
	const line = stdout.trim().split('\n').pop() ?? '';
	let report: Omit<DrillReport, 'ms' | 'exitCode' | 'stderr'>;
	try {
		report = JSON.parse(line);
	} catch (error) {
		throw new RuntimeFailure('protocol', stdout || stderr, { cause: error });
	}
	return { ...report, ms, exitCode, stderr };
}

/** Release the 2 GiB guest when the user switches to another track's runtime. */
export function stop(): void {
	guest?.stop({ code: 0, reason: 'track switched' });
	guest = null;
	booted = null;
}

/** The module the track registry loads: one object, no default export. */
const goRuntime: RuntimeModule = { onProgress, boot, runFree, runDrill, stop };
export default goRuntime;
