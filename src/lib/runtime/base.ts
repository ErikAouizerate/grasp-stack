/**
 * Where the interpreter assets live, and how they are cached.
 *
 * They are *not* part of the build: `npm run build` writes a few megabytes of
 * site, and `runtime/` (61 MB for Python) is deployed separately and served by
 * `PUBLIC_RUNTIME_BASE_URL` — a `/runtime/` sub-path on the same host, or a
 * CDN. Nothing is fetched until the user enters a track that needs it.
 *
 * Browsers get their assets through Cache Storage: hosts serve unhashed files
 * with `max-age=0`, so without this cache every visit would download the kernel
 * again. The cache is keyed by the manifest version, so bumping the runtime
 * invalidates it instead of mixing two versions.
 */
import { PUBLIC_RUNTIME_BASE_URL } from '$app/env/public';
import assets from './assets.json';
import { RuntimeFailure } from './types.ts';

/**
 * Base URL of the runtime assets, always with a trailing slash. It is declared
 * in `src/env.ts` and inlined at build time: the deployment decides where the
 * 61 MB live (`.env`), the code never hard-codes the host.
 */
export const runtimeBase: string = PUBLIC_RUNTIME_BASE_URL.endsWith('/')
	? PUBLIC_RUNTIME_BASE_URL
	: `${PUBLIC_RUNTIME_BASE_URL}/`;

export const runtimeUrl = (path: string): string => `${runtimeBase}${path.replace(/^\/+/, '')}`;

/**
 * A runtime asset URL, pinned to the manifest version. Every host can then send
 * `immutable` for these paths: a new runtime is a new URL, never a stale file.
 */
export const versionedUrl = (manifest: RuntimeManifest, path: string): string =>
	`${runtimeUrl(path)}?v=${manifest.version}`;

/** Sizes and version of everything the first visit transfers, written by `prepare:runtime`. */
export type RuntimeManifest = {
	version: string;
	/** Total bytes of the files this manifest lists. */
	total: number;
	files: Record<string, number>;
};

/**
 * The manifest keys one runtime transfers on its first visit: the host's files
 * (kernel, image), the index of every Alpine repository the track installs
 * from, and the packages themselves.
 *
 * The manifest is shared by every track, so its `total` is the sum over all of
 * them; a runtime reports its own subset, or the progress bar would promise a
 * download nobody asked for.
 */
export const runtimeFiles = (packages: Record<string, string>): string[] => [
	...Object.keys(assets.release),
	// `<repo>/<arch>/<file>`: the repository is the key's first segment, so a
	// track that installs nothing from `community` never fetches its index.
	...apkRepositories(packages).flatMap((repo) =>
		Object.keys(assets.alpine)
			.filter((path) => path.startsWith(`${repo}/`))
			.map((path) => `${assets.apkDir}/${path}`)
	),
	...Object.keys(packages).map(apkPath)
];

/** `main/aarch64/python3-…apk` → `alpine/v3.24/main/aarch64/python3-…apk`. */
const apkPath = (name: string): string => `${assets.apkDir}/${name}`;

/** The repository an apk path belongs to (`main`, `community`). */
const repoOf = (path: string): string => path.split('/')[0];

/**
 * The Alpine repositories a track installs from, in declaration order: one
 * entry per repository its packages.json names. It is both what the guest's
 * `/etc/apk/repositories` lists and what decides which indexes it fetches.
 */
export const apkRepositories = (packages: Record<string, string>): string[] => [
	...new Set(Object.keys(packages).map(repoOf))
];

/** The guest's `/etc/apk/repositories`: plain HTTP, served by the site itself. */
export const apkRepositoryUrls = (packages: Record<string, string>): string[] => {
	const host = new URL(assets.apkRepo).host;
	return apkRepositories(packages).map((repo) => `http://${host}/${assets.apkDir}/${repo}`);
};

/**
 * Bytes one runtime transfers on a first visit, from the shared manifest.
 *
 * `extra` names the assets a track serves itself, outside the apk list: a
 * framework's npm tree is one tarball, not a package manager (see
 * `runner/npm.json`).
 */
export const totalBytes = (
	manifest: RuntimeManifest,
	packages: Record<string, string>,
	extra: string[] = []
): number =>
	[...runtimeFiles(packages), ...extra].reduce((sum, path) => sum + (manifest.files[path] ?? 0), 0);

let manifestPromise: Promise<RuntimeManifest> | null = null;

/** The manifest is tiny and must never be stale: it carries the cache version. */
export function getManifest(): Promise<RuntimeManifest> {
	if (!manifestPromise) {
		manifestPromise = fetch(runtimeUrl('manifest.json'), { cache: 'no-cache' })
			.then((response) => {
				if (!response.ok) throw new RuntimeFailure('network', `manifest.json → ${response.status}`);
				return response.json() as Promise<RuntimeManifest>;
			})
			.catch((error) => {
				manifestPromise = null;
				throw error instanceof RuntimeFailure
					? error
					: new RuntimeFailure('network', `manifest.json: ${String(error)}`, { cause: error });
			});
	}
	return manifestPromise;
}

const CACHE_PREFIX = 'grasp-runtime-';

/**
 * Drop the caches of previous runtime versions. Called once per manifest load;
 * a stale cache is otherwise never read, only left on disk.
 */
async function prune(keep: string): Promise<void> {
	if (typeof caches === 'undefined') return;
	for (const name of await caches.keys()) {
		if (name.startsWith(CACHE_PREFIX) && name !== keep) await caches.delete(name);
	}
}

/**
 * Fetch a runtime asset, from Cache Storage when possible, reporting bytes as
 * they arrive. Returns the body: one file at a time, so buffering is bounded by
 * the largest asset (the 12.8 MB kernel).
 */
export async function fetchAsset(
	manifest: RuntimeManifest,
	path: string,
	onBytes?: (bytes: number) => void
): Promise<ArrayBuffer> {
	const url = versionedUrl(manifest, path);

	// No Cache Storage (or no manifest): a plain fetch still works.
	if (typeof caches === 'undefined') {
		const response = await request(url, onBytes);
		return response.arrayBuffer();
	}

	const name = `${CACHE_PREFIX}${manifest.version}`;
	const cache = await caches.open(name);
	const hit = await cache.match(url);
	if (hit) {
		const cached = await hit.arrayBuffer();
		onBytes?.(cached.byteLength);
		return cached;
	}

	const response = await request(url, onBytes);
	const bytes = await response.arrayBuffer();
	// Cache only complete, successful bodies.
	await cache.put(url, new Response(bytes.slice(0), { headers: response.headers }));
	void prune(name);
	return bytes;
}

/** A GET that counts the bytes as they stream in. */
async function request(url: string, onBytes?: (bytes: number) => void): Promise<Response> {
	const response = await fetch(url);
	if (!response.ok) throw new RuntimeFailure('network', `${url} → ${response.status}`);
	if (!onBytes || !response.body) return response;

	const reader = response.body.getReader();
	const chunks: Uint8Array[] = [];
	let size = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
		size += value.byteLength;
		onBytes(value.byteLength);
	}
	const body = new Uint8Array(size);
	let offset = 0;
	for (const chunk of chunks) {
		body.set(chunk, offset);
		offset += chunk.byteLength;
	}
	// The body is decoded by now: keeping the original encoding and length
	// headers would describe bytes that are no longer there.
	const headers = new Headers(response.headers);
	headers.delete('content-encoding');
	headers.delete('content-length');
	return new Response(body, { status: response.status, headers });
}
