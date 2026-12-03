#!/usr/bin/env node
/**
 * Fetches everything the browser sandbox needs, into static/.
 *
 *   static/runtime/                     the kernel, the Alpine image, Python's packages
 *   static/runtime/vendor/unkernel/     the unkernel SDK, copied from node_modules
 *
 * The files are pinned by version and sha256, and skipped when already there,
 * so `npm run dev` and `npm run build` can call this on every run.
 * They are git-ignored: a checkout stays small, and the build fetches them.
 *
 * Python 3 is installed *in the guest* by `apk add` (see lib/runner/kernel.js),
 * from the .apk files below: no network and no proxy at runtime, so the site
 * stays a plain static site.
 */
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const STATIC = join(ROOT, 'static');
const SDK_SRC = join(ROOT, 'node_modules/unkernel');
const VENDOR = join(STATIC, 'runtime/vendor/unkernel');
const RUNTIME = join(STATIC, 'runtime');

const UNKERNEL_VERSION = '0.3.0-261202-b033dc7';
const RELEASE = `https://github.com/pithings/unkernel/releases/download/v${UNKERNEL_VERSION}/`;

// Alpine 3.24, main repository, aarch64: what `apk add python3` pulls, in the
// order apk asks for it. Regenerate with the URLs printed by a `fetchRoutes`
// handler that logs what the guest requests (see the README).
const ALPINE_REPO = 'https://dl-cdn.alpinelinux.org/alpine/v3.24/main/aarch64/';
// The index is stored with a .bin suffix: dev servers send *.gz with
// Content-Encoding: gzip, and the guest would receive the decompressed tar
// instead of the gzip archive apk expects (see lib/runner/kernel.js).
const ALPINE_FILES = {
	'APKINDEX.tar.gz.bin': 'b78769df2cbcd750e23007426d417b93d03daf88c9d75a306afc2f80506ff0c7',
	'libexpat-2.11.0-r0.apk': 'cf19455af9c5c9dcd3915294d299f743553855519431bba38577b8c4a23c4373',
	'libbz2-1.0.8-r6.apk': '28cb76bb6d11d2a55c3061b5fcb2ab84996412a248b2c9fe52bb710d0a2a84e7',
	'libffi-3.8.2-r0.apk': '231d78957b26072bee17deab6cfc26c6ad3336ab52435f479ad63a2af1e6d1d4',
	'xz-libs-5.8.4-r0.apk': '9be375832e747afe14f98e400e8b55d8f6fde25e41663090c81600628daab093',
	'libgcc-15.2.0-r5.apk': '369aaa6e9d099a737bad6dd3e6c2fe7bb1547ca26d22b94ee0411228f709b403',
	'libstdc++-15.2.0-r5.apk': '2302e766d4e4926038ec166ecb85837ee884576115236ddb565e3a5fca4a11d7',
	'mpdecimal-4.0.1-r0.apk': '358959600f99f58deee30ca9089c7f6f0f1bd73cc0021e321a7dbf6f735935c6',
	'ncurses-terminfo-base-6.6_p20260516-r0.apk':
		'e0c546b9461bdce206a90bc720cb69aa4628b5a5b8d908c3e5084e00f28f6a9d',
	'libncursesw-6.6_p20260516-r0.apk':
		'51a7aa4b3ec40b144d0801c0544e0a9f62e2a41d04b6067bb5e95786040741c6',
	'libpanelw-6.6_p20260516-r0.apk':
		'a6912c654c821db4f8a801321709205bd482b0e515b862f2d02045e21b73d97d',
	'readline-8.3.3-r1.apk': '9f0ae0923c02b0d6aba62e9173542b65396ba3f0efefcbf087ea32f1120e7b34',
	'sqlite-libs-3.53.4-r0.apk': 'b39d8d73c1208838a436f2d481ba605b52a095f8d6ff781556eafc81cd1a13e9',
	'python3-3.14.10-r2.apk': '5b3b31cb75a51d0b4956d128f3d737be654740590c0262c4fbd6aae2dfb2afb4',
	'gdbm-1.26-r0.apk': 'bad50eb26533e2f58e014fbcd3c1744f2fdb79954af6e3c188ccd059251c7790',
	'python3-ndbm-3.14.10-r3.apk': '3c38ca3d623a6a4e32f81245d469c315ef63bfd4944d50b8f7abc00429273019',
	'python3-pycache-pyc0-3.14.10-r2.apk':
		'6c9c1ec8d5be14c19e333a33a09839fc397a814822868661e886eaa5d94398de',
	// The bash track's toolchain: a real bash 5 (busybox ash has no `[[ ]]`,
	// no arrays, no `${v//a/b}`), plus jq so its harness reads the same JSON
	// protocol as Python's. readline and ncurses are already in the list above.
	'bash-5.3.9-r1.apk': '95f4f976bdf2f4ca18ff41c32916eb6d7b12a0dae12504d55d04427460d6542f',
	'jq-1.8.2-r0.apk': '1c146410d19ea643e81414352bc259ef9d2bf75d8c7208334614cca124a13f43',
	'oniguruma-6.9.10-r0.apk': 'df2b17f23b16edb362db6cc4750c4e51afe91573616c2c123365b94fdec29036'
};

// What each interpreter's installer asks apk for. One shared directory, so a
// package pinned for both is downloaded once; the manifest carries a total per
// interpreter, which is what its progress window reports.
const TRACK_PACKAGES = {
	python: [
		'APKINDEX.tar.gz.bin',
		'libexpat-2.11.0-r0.apk',
		'libbz2-1.0.8-r6.apk',
		'libffi-3.8.2-r0.apk',
		'xz-libs-5.8.4-r0.apk',
		'libgcc-15.2.0-r5.apk',
		'libstdc++-15.2.0-r5.apk',
		'mpdecimal-4.0.1-r0.apk',
		'ncurses-terminfo-base-6.6_p20260516-r0.apk',
		'libncursesw-6.6_p20260516-r0.apk',
		'libpanelw-6.6_p20260516-r0.apk',
		'readline-8.3.3-r1.apk',
		'sqlite-libs-3.53.4-r0.apk',
		'python3-3.14.10-r2.apk',
		'gdbm-1.26-r0.apk',
		'python3-ndbm-3.14.10-r3.apk',
		'python3-pycache-pyc0-3.14.10-r2.apk'
	],
	bash: [
		'APKINDEX.tar.gz.bin',
		'readline-8.3.3-r1.apk',
		'libncursesw-6.6_p20260516-r0.apk',
		'ncurses-terminfo-base-6.6_p20260516-r0.apk',
		'bash-5.3.9-r1.apk',
		'jq-1.8.2-r0.apk',
		'oniguruma-6.9.10-r0.apk'
	]
};

// The kernel is decompressed in the browser (DecompressionStream): 4.8 MB
// instead of 12.8 MB over the wire. The image is read with range requests.
const RELEASE_FILES = {
	'unkernel.wasm.gz': '0864431dc89872d5b80c0ed7b11600374cd763ea3338da75dbd662f726a4675e',
	// alpine.erofs, checked against the release's distros.json too.
	'alpine.erofs': '2826402c876e22d1ac0fa07d9324eb66273234aaaf8e81b8b8521db517e3c395'
};

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * The version the browser keys its cache on: the pinned kernel plus every
 * package hash, so re-running `prepare:runtime` with a new package invalidates
 * the old copies instead of mixing two runtimes.
 */
const RUNTIME_VERSION = createHash('sha256')
	.update(JSON.stringify({ UNKERNEL_VERSION, ALPINE_FILES, RELEASE_FILES }))
	.digest('hex')
	.slice(0, 16);

/**
 * What the browser has to download, written next to the assets: the progress
 * window needs a total before it fetches anything, and the cache needs a
 * version. Keys are the paths the loader and the guest ask for.
 */
async function writeManifest() {
	const files = {};
	for (const name of Object.keys(RELEASE_FILES)) {
		files[name] = await sizeOf(join(RUNTIME, name));
	}
	for (const name of Object.keys(ALPINE_FILES)) {
		files[`alpine/v3.24/main/aarch64/${name}`] = await sizeOf(
			join(RUNTIME, 'alpine/v3.24/main/aarch64', name)
		);
	}
	const total = Object.values(files).reduce((sum, size) => sum + size, 0);

	// A first visit downloads the kernel, the image and its own packages only.
	const apkKey = (name) => `alpine/v3.24/main/aarch64/${name}`;
	const releaseKeys = Object.keys(RELEASE_FILES);
	const runtimes = Object.fromEntries(
		Object.entries(TRACK_PACKAGES).map(([track, packages]) => [
			track,
			{
				total: [...releaseKeys, ...packages.map(apkKey)].reduce(
					(sum, key) => sum + (files[key] ?? 0),
					0
				)
			}
		])
	);
	await writeFile(
		join(RUNTIME, 'manifest.json'),
		`${JSON.stringify({ version: RUNTIME_VERSION, total, files, runtimes }, null, '\t')}\n`
	);
	return { version: RUNTIME_VERSION, total, files, runtimes };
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

	let bytes = 0;
	for (const [name, hash] of Object.entries(RELEASE_FILES)) {
		bytes += await download(RELEASE + name, join(RUNTIME, name), hash);
	}
	for (const [name, hash] of Object.entries(ALPINE_FILES)) {
		// The .bin suffix is local: apk still asks for the archive's real name.
		bytes += await download(
			ALPINE_REPO + name.replace(/\.bin$/, ''),
			join(RUNTIME, 'alpine/v3.24/main/aarch64', name),
			hash
		);
	}

	const manifest = await writeManifest();
	console.log(
		`  ${(manifest.total / 1e6).toFixed(1)} MB on disk${bytes ? `, ${(bytes / 1e6).toFixed(1)} MB fetched` : ''}`
	);
}

main().catch((error) => {
	console.error(`fetch-runtime: ${error.message}`);
	process.exit(1);
});
