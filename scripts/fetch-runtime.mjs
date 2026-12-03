#!/usr/bin/env node
/**
 * Fetches everything the browser sandbox needs, into static/.
 *
 *   static/runtime/                     the kernel, the Alpine image, the packages of every track
 *   static/runtime/vendor/unkernel/     the unkernel SDK, copied from node_modules
 *
 * The download list is data, not code: `src/lib/runtime/assets.json` pins the
 * kernel, the image and the apk index every track shares, and each track pins
 * the packages its interpreter needs in `src/lib/tracks/<slug>/runner/packages.json`.
 * A new interpreter is therefore a new packages file, not an edit here.
 *
 * The files are pinned by version and sha256, and skipped when already there,
 * so `pnpm run dev` and `pnpm run build` can call this on every run.
 * They are git-ignored: a checkout stays small, and the build fetches them.
 *
 * Python 3 and Node are installed *in the guest* by `apk add` (see the track's
 * runner), from the .apk files below: no network and no proxy at runtime, so
 * the site stays a plain static site.
 */
import { createHash } from 'node:crypto';
import {
	copyFile,
	mkdir,
	readdir,
	readFile,
	rm,
	stat,
	writeFile
} from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const STATIC = join(ROOT, 'static');
const RUNTIME = join(STATIC, 'runtime');
const SDK_SRC = join(ROOT, 'node_modules/unkernel');
const VENDOR = join(RUNTIME, 'vendor/unkernel');
const TRACKS = join(ROOT, 'src/lib/tracks');
const ASSETS = join(ROOT, 'src/lib/runtime/assets.json');

const UNKERNEL_VERSION = '0.3.0-261202-b033dc7';
const RELEASE = `https://github.com/pithings/unkernel/releases/download/v${UNKERNEL_VERSION}/`;

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));

/**
 * The shared assets: the kernel (decompressed in the browser, 4.8 MB instead
 * of 12.8 MB over the wire), the Alpine image (read with range requests), and
 * the package index apk resolves dependencies from.
 */
const assets = await readJson(ASSETS);

/**
 * Every track's package set, from its `runner/packages.json`. The index is
 * stored with a .bin suffix: dev servers send *.gz with Content-Encoding: gzip,
 * and the guest would receive the decompressed tar instead of the gzip archive
 * apk expects (see the track's runner).
 */
async function trackPackages() {
	const packages = {};
	for (const entry of await readdir(TRACKS, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const path = join(TRACKS, entry.name, 'runner/packages.json');
		try {
			packages[entry.name] = await readJson(path);
		} catch (error) {
			if (error.code === 'ENOENT') continue;
			throw error;
		}
	}
	return packages;
}

const packages = await trackPackages();

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * The version the browser keys its cache on: the pinned kernel plus every
 * package hash of every track, so re-running `prepare:runtime` with a new
 * package invalidates the old copies instead of mixing two runtimes.
 */
const RUNTIME_VERSION = createHash('sha256')
	.update(JSON.stringify({ UNKERNEL_VERSION, assets, packages }))
	.digest('hex')
	.slice(0, 16);

/**
 * What the browser has to download, written next to the assets: the progress
 * window needs a total before it fetches anything, and the cache needs a
 * version. Keys are the paths the loader and the guest ask for.
 */
async function writeManifest() {
	const files = {};
	for (const name of Object.keys(assets.release)) {
		files[name] = await sizeOf(join(RUNTIME, name));
	}
	const index = Object.keys(assets.apkIndex);
	const apks = new Set(Object.values(packages).flatMap((list) => Object.keys(list)));
	for (const name of [...index, ...apks]) {
		files[`${assets.apkDir}/${name}`] = await sizeOf(join(RUNTIME, assets.apkDir, name));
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
	if (expected && got !== expected) {
		throw new Error(`${url}: sha256 ${got}, expected ${expected}`);
	}
	await mkdir(dirname(dest), { recursive: true });
	await writeFile(dest, bytes);
	console.log(`${(bytes.length / 1e6).toFixed(1)} MB`);
	return bytes.length;
}

async function vendorSdk() {
	let version;
	try {
		version = JSON.parse(await readFile(join(SDK_SRC, 'package.json'), 'utf8')).version;
	} catch {
		throw new Error('node_modules/unkernel is missing: run `pnpm install` first');
	}
	if (version !== UNKERNEL_VERSION) {
		throw new Error(
			`node_modules/unkernel is ${version}, this script pins ${UNKERNEL_VERSION}: ` +
				`update UNKERNEL_VERSION (and the release URLs) or the dependency`
		);
	}

	// Vendored rather than bundled: the SDK resolves its kernel relative to its
	// own URL, and we load it with a plain dynamic import (see kernel.ts).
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

	let bytes = 0;
	for (const [name, hash] of Object.entries(assets.release)) {
		bytes += await download(RELEASE + name, join(RUNTIME, name), hash);
	}

	const apkDir = join(RUNTIME, assets.apkDir);
	const apks = new Set(Object.values(packages).flatMap((list) => Object.entries(list)));
	for (const [name, hash] of Object.entries(assets.apkIndex)) {
		// The .bin suffix is local: apk still asks for the archive's real name.
		bytes += await download(
			assets.apkRepo + name.replace(/\.bin$/, ''),
			join(apkDir, name),
			hash
		);
	}
	for (const [name, hash] of new Map(apks)) {
		bytes += await download(assets.apkRepo + name, join(apkDir, name), hash);
	}

	const manifest = await writeManifest();
	const tracks = Object.keys(packages).join(', ');
	console.log(
		`  ${(manifest.total / 1e6).toFixed(1)} MB on disk for ${tracks}` +
			`${bytes ? `, ${(bytes / 1e6).toFixed(1)} MB fetched` : ''}`
	);
}

main().catch((error) => {
	console.error(`fetch-runtime: ${error.message}`);
	process.exit(1);
});
