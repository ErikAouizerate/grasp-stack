#!/usr/bin/env node
/**
 * Fetches everything the browser sandbox needs, into static/.
 *
 *   static/runtime/                     the kernel, the Alpine image, the .apk files
 *   static/runtime/vendor/unkernel/     the unkernel SDK, copied from node_modules
 *
 * The files are pinned by version and sha256, and skipped when already there,
 * so `pnpm run dev` and `pnpm run build` can call this on every run.
 * They are git-ignored: a checkout stays small, and the build fetches them.
 *
 * What is fetched comes from two descriptors, so a track never edits this file:
 *
 *   src/lib/runtime/assets.json          the host: kernel, image, apk indexes
 *   src/lib/runtime/apk-index/           the two indexes themselves, committed
 *                                        (Alpine rewrites them constantly: see HOST.alpine)
 *   src/lib/tracks/<slug>/runner/packages.json
 *                                        the .apk files that track installs,
 *                                        keyed `<repo>/<arch>/<file>`
 *
 * The interpreter is installed *in the guest* by `apk add`, from those files:
 * no network and no proxy at runtime, so the site stays a plain static site.
 */
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { warmTrack } from './warm-runtime.mjs';
import { npmTrack, trackNpm } from './fetch-npm.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const STATIC = join(ROOT, 'static');
const TRACKS = join(ROOT, 'src/lib/tracks');
const SDK_SRC = join(ROOT, 'node_modules/unkernel');
const VENDOR = join(STATIC, 'runtime/vendor/unkernel');
const RUNTIME = join(STATIC, 'runtime');

const UNKERNEL_VERSION = '0.3.0-261202-b033dc7';
const RELEASE = `https://github.com/pithings/unkernel/releases/download/v${UNKERNEL_VERSION}/`;

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));

/** The host's assets: the kernel, the image, the apk index. Shared by every track. */
const HOST = await readJson(join(ROOT, 'src/lib/runtime/assets.json'));

/**
 * Every track's package list, keyed by slug. A track without a sandbox has no
 * `runner/packages.json` and simply does not appear here.
 */
async function trackPackages() {
	const out = {};
	for (const slug of await readdir(TRACKS)) {
		if (!(await stat(join(TRACKS, slug))).isDirectory()) continue;
		try {
			out[slug] = await readJson(join(TRACKS, slug, 'runner/packages.json'));
		} catch (error) {
			if (error.code !== 'ENOENT') throw error;
		}
	}
	return out;
}

/**
 * Every track's seed, keyed by slug: an asset no host ships, so the track
 * publishes its copy and pins it by sha256 (Go's build cache). See
 * `warm-runtime.mjs`.
 */
async function trackSeeds() {
	const out = {};
	for (const slug of await readdir(TRACKS)) {
		if (!(await stat(join(TRACKS, slug))).isDirectory()) continue;
		try {
			out[slug] = await readJson(join(TRACKS, slug, 'runner/warm.json'));
		} catch (error) {
			if (error.code !== 'ENOENT') throw error;
		}
	}
	return out;
}

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * The version the browser keys its cache on: the pinned kernel, every package
 * hash, every seed pin and every npm tree, so re-running `prepare:runtime` with
 * a new package or a republished build cache invalidates the old copies instead
 * of mixing two runtimes.
 */
const RUNTIME_VERSION = createHash('sha256')
	.update(
		JSON.stringify({
			UNKERNEL_VERSION,
			host: HOST,
			packages: await trackPackages(),
			seeds: await trackSeeds(),
			npm: await trackNpm()
		})
	)
	.digest('hex')
	.slice(0, 16);

/**
 * What the browser has to download, written next to the assets: the progress
 * window needs a total before it fetches anything, and the cache needs a
 * version. Keys are the paths the loader and the guest ask for.
 */
async function writeManifest(packages, seeds, npm) {
	const files = {};
	for (const name of Object.keys(HOST.release)) {
		files[name] = await sizeOf(join(RUNTIME, name));
	}
	for (const name of Object.keys(HOST.alpine)) {
		files[`${HOST.apkDir}/${name}`] = await sizeOf(join(RUNTIME, HOST.apkDir, name));
	}
	for (const list of Object.values(packages)) {
		for (const name of Object.keys(list)) {
			files[`${HOST.apkDir}/${name}`] = await sizeOf(join(RUNTIME, HOST.apkDir, name));
		}
	}
	for (const spec of Object.values(seeds)) {
		files[spec.file] = await sizeOf(join(RUNTIME, spec.file));
	}
	for (const spec of Object.values(npm)) {
		files[spec.file] = await sizeOf(join(RUNTIME, spec.file));
	}
	const total = Object.values(files).reduce((sum, size) => sum + size, 0);
	await writeFile(
		join(RUNTIME, 'manifest.json'),
		`${JSON.stringify({ version: RUNTIME_VERSION, total, files }, null, '\t')}\n`
	);
	return { version: RUNTIME_VERSION, total, files };
}
async function sizeOf(path) {
	try {
		return (await stat(path)).size;
	} catch {
		return 0;
	}
}

async function verified(path, expected) {
	try {
		return sha256(await readFile(path)) === expected;
	} catch {
		return false;
	}
}

async function download(url, dest, expected) {
	if (await verified(dest, expected)) return 0;
	process.stdout.write(`  ${relative(STATIC, dest)} ... `);
	const res = await fetch(url);
	if (!res.ok) throw new Error(`${url} -> ${res.status} ${res.statusText}`);
	const bytes = Buffer.from(await res.arrayBuffer());
	const got = sha256(bytes);
	if (!expected) throw new Error(`${url}: no sha256 pin in the descriptors`);
	if (got !== expected) {
		throw new Error(`${url}: sha256 ${got}, expected ${expected}`);
	}
	await mkdir(dirname(dest), { recursive: true });
	await writeFile(dest, bytes);
	console.log(`${(bytes.length / 1e6).toFixed(1)} MB`);
	return bytes.length;
}

/**
 * Copy a committed snapshot where the guest's mirror serves it, checking it
 * against the pin. Nothing is fetched: the index is repository data, not a
 * host asset (see the HOST.alpine loop).
 */
async function place(source, dest, expected) {
	if (await verified(dest, expected)) return;
	process.stdout.write(`  ${relative(STATIC, dest)} ... `);
	let bytes;
	try {
		bytes = await readFile(source);
	} catch (error) {
		if (error.code !== 'ENOENT') throw error;
		throw new Error(`${relative(ROOT, source)}: committed snapshot missing`, { cause: error });
	}
	const got = sha256(bytes);
	if (got !== expected) {
		throw new Error(`${relative(ROOT, source)}: sha256 ${got}, expected ${expected}`);
	}
	await mkdir(dirname(dest), { recursive: true });
	await writeFile(dest, bytes);
	console.log(`committed snapshot, ${(bytes.length / 1e6).toFixed(1)} MB`);
}

async function vendorSdk() {
	let version;
	try {
		version = JSON.parse(await readFile(join(SDK_SRC, 'package.json'), 'utf8')).version;
	} catch {
		throw new Error('node_modules/unkernel is missing: run `npm install` first');
	}
	if (version !== UNKERNEL_VERSION) {
		throw new Error(
			`node_modules/unkernel is ${version}, this script pins ${UNKERNEL_VERSION}: ` +
				`update UNKERNEL_VERSION (and the release URLs) or the dependency`
		);
	}

	// Vendored rather than bundled: the SDK resolves its kernel relative to its
	// own URL, and we load it with a plain dynamic import (see kernel.js).
	await rm(VENDOR, { recursive: true, force: true });
	await mkdir(join(VENDOR, '_chunks'), { recursive: true });
	for (const name of await readdir(join(SDK_SRC, 'dist', '_chunks'))) {
		await copyFile(join(SDK_SRC, 'dist', '_chunks', name), join(VENDOR, '_chunks', name));
	}
	const files = { 'web.mjs': 'dist', LICENSE: '.', 'LICENSE-MIT': '.', 'THIRD-PARTY.md': '.' };
	for (const [name, dir] of Object.entries(files)) {
		await copyFile(join(SDK_SRC, dir, name), join(VENDOR, name));
	}
	console.log(`  vendor/unkernel ${version}`);
}

async function main() {
	console.log('runtime assets');
	await vendorSdk();

	const packages = await trackPackages();
	const pinned = {};
	for (const [slug, list] of Object.entries(packages)) {
		for (const [name, hash] of Object.entries(list)) {
			if (pinned[name] && pinned[name] !== hash) {
				throw new Error(`${name}: pinned twice with different hashes (${slug})`);
			}
			pinned[name] = hash;
		}
	}

	let bytes = 0;
	for (const [name, hash] of Object.entries(HOST.release)) {
		bytes += await download(RELEASE + name, join(RUNTIME, name), hash);
	}
	// The indexes are committed snapshots, not downloads: Alpine rewrites them
	// whenever any package of the branch is rebuilt, so a build that fetched
	// them would break for a package no track uses (see AGENTS.md).
	for (const [name, hash] of Object.entries(HOST.alpine)) {
		await place(join(ROOT, HOST.apkIndexDir, name), join(RUNTIME, HOST.apkDir, name), hash);
	}
	for (const [name, hash] of Object.entries(pinned)) {
		// The .bin suffix is local: apk still asks for the archive's real name.
		bytes += await download(
			HOST.apkRepo + name.replace(/\.bin$/, ''),
			join(RUNTIME, HOST.apkDir, name),
			hash
		);
	}

	const seeds = await trackSeeds();
	for (const [slug, spec] of Object.entries(seeds)) {
		await warmTrack({ slug, spec, runtimeDir: RUNTIME });
	}

	// npm is not an apk: a framework track serves its tree, built from its
	// committed lockfile and pinned in `runner/npm.json`.
	const npm = await trackNpm();
	for (const [slug, spec] of Object.entries(npm)) {
		await npmTrack({ slug, spec, runtimeDir: RUNTIME });
	}

	const manifest = await writeManifest(packages, seeds, npm);
	// What each track transfers on a first visit: the progress window shows it
	// before the manifest lands, and README quotes it.
	for (const [slug, list] of Object.entries(packages)) {
		const repos = new Set(Object.keys(list).map((name) => name.split('/')[0]));
		const keys = [
			...Object.keys(HOST.release),
			...Object.keys(HOST.alpine)
				.filter((path) => repos.has(path.split('/')[0]))
				.map((path) => `${HOST.apkDir}/${path}`),
			...Object.keys(list).map((name) => `${HOST.apkDir}/${name}`),
			...(seeds[slug] ? [seeds[slug].file] : []),
			...(npm[slug] ? [npm[slug].file] : [])
		];
		const total = keys.reduce((sum, key) => sum + (manifest.files[key] ?? 0), 0);
		console.log(`  ${slug}: ${(total / 1e6).toFixed(1)} MB on a first visit`);
	}
	console.log(
		`  ${(manifest.total / 1e6).toFixed(1)} MB on disk${bytes ? `, ${(bytes / 1e6).toFixed(1)} MB fetched` : ''}`
	);
}

main().catch((error) => {
	console.error(`fetch-runtime: ${error.message}`);
	process.exit(1);
});
