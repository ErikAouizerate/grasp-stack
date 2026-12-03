#!/usr/bin/env node
/**
 * The seed of a track: the runtime asset no host ships, Go's build cache.
 *
 * A `go build` cold costs about five minutes inside the guest, because the
 * toolchain ships no precompiled standard library: it compiles it into its own
 * build cache on first use. Warm, the same build takes three seconds, and the
 * cache transfers between boots, so the site ships it instead of making every
 * reader wait for it.
 *
 * A track declares the seed in `src/lib/tracks/<slug>/runner/warm.json`:
 *
 *   { "file": "go/gocache-go1.26.11.tar.gz",  path under `static/runtime/`, and
 *                                             the name carries the toolchain
 *                                             version: a new one is a new file
 *     "url": "https://…",                     the published copy of that file
 *     "sha256": "…",                          what that copy must hash to
 *     "cache": "/tmp/gocache",                the directory the toolchain fills
 *     "add": "go",                            the apk names to install first
 *     "program": ["package main", …] }        what to compile to fill the cache
 *
 * `prepare:runtime` downloads the published copy and checks its sha256: no
 * guest is booted to compile a standard library, which is what made every
 * deployment pay six minutes. The recipe is only run by hand —
 * `node scripts/warm-runtime.mjs go` — when the toolchain or the recipe
 * changes; it prints the sha256 to pin, and the command that publishes it.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { createKernel, fetchRoutes, nodeFs } from 'unkernel/node';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const HOST = 'dl-cdn.alpinelinux.org';
const APK_DIR = 'alpine/v3.24';
/** A cold toolchain needs about five minutes; its install and the boot, more. */
const BUILD_TIMEOUT_MS = 1_200_000;

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * Put a track's seed in `static/runtime/`: the copy the site serves, downloaded
 * from wherever `warm.json` says it is published. Nothing boots.
 */
export async function warmTrack({ slug, spec, runtimeDir, run = console.log }) {
	if (!spec.sha256) throw new Error(`${slug}: warm.json has no sha256 pin`);
	const target = join(runtimeDir, spec.file);
	await dropOlderSeeds(runtimeDir, spec.file);
	if (await verified(target, spec.sha256)) {
		run(`  ${slug}: ${spec.file} (published copy)`);
		return spec.file;
	}

	const response = await fetch(spec.url, { redirect: 'follow' });
	if (!response.ok) throw new Error(`${spec.url} -> ${response.status} ${response.statusText}`);
	const bytes = Buffer.from(await response.arrayBuffer());
	const got = sha256(bytes);
	if (got !== spec.sha256) {
		throw new Error(`${spec.url}: sha256 ${got}, expected ${spec.sha256}`);
	}
	await mkdir(dirname(target), { recursive: true });
	await writeFile(target, bytes);
	run(`  ${slug}: ${spec.file} ... ${(bytes.length / 1e6).toFixed(1)} MB`);
	return spec.file;
}

/**
 * Build a track's seed in the guest, from the recipe in `warm.json`. Slow by
 * design: only a new toolchain or a new recipe needs it.
 */
export async function buildSeed({ slug, spec, packages, runtimeDir, run = console.log }) {
	const target = join(runtimeDir, spec.file);
	const name = spec.file.slice(spec.file.lastIndexOf('/') + 1);
	await dropOlderSeeds(runtimeDir, spec.file);

	const out = dirname(target);
	await mkdir(out, { recursive: true });
	const started = Date.now();
	run(`  ${slug}: ${spec.file}, compiling the toolchain's cache (~6 min)`);

	const vm = await createKernel({
		kernel: gunzipSync(await readFile(join(runtimeDir, 'unkernel.wasm.gz'))),
		distro: join(runtimeDir, 'alpine.erofs'),
		// The apks come from the site's own copy, never from the network: the
		// guest only talks to the mirror the browser serves it.
		net: fetchRoutes(undefined, { [HOST]: (request) => servePackage(runtimeDir, request) }),
		mounts: { '/mnt/out': { fs: nodeFs(out) } },
		memoryMiB: 2048,
		log: () => {}
	});

	try {
		const script = [
			'set -e',
			`printf '%s\\n' ${repositories(packages)
				.map((repo) => `http://${HOST}/${APK_DIR}/${repo}`)
				.join(' ')} > /etc/apk/repositories`,
			`apk add -q --no-progress ${spec.add}`,
			'mkdir -p /tmp/warm',
			`cat > /tmp/warm/main.go <<'PROGRAM'`,
			...spec.program,
			'PROGRAM',
			`cd /tmp/warm && GOCACHE=${spec.cache} CGO_ENABLED=0 go build -o program main.go`,
			// The tarball carries the cache directory under the name the track
			// unpacks it with, so the guest does not have to guess.
			`tar czf /mnt/out/${name} -C ${dirname(spec.cache)} ${spec.cache.slice(spec.cache.lastIndexOf('/') + 1)}`
		].join('\n');
		const result = await vm.exec('/bin/sh', ['-s'], {
			user: 'root',
			timeout: BUILD_TIMEOUT_MS,
			input: script,
			encoding: 'utf8'
		});
		if (result.exitCode !== 0) throw new Error(result.stderr || result.stdout);
	} finally {
		vm.stop({ code: 0, reason: 'warm-up done' });
	}

	const { size } = await stat(target);
	run(
		`  ${slug}: ${spec.file} ... ${(size / 1e6).toFixed(1)} MB in ${Math.round((Date.now() - started) / 1000)} s`
	);
	return spec.file;
}

/** The repositories the install will ask for: one per package in `packages.json`. */
function repositories(packages) {
	return [...new Set(Object.keys(packages).map((name) => name.split('/')[0]))];
}

/** apk's requests, answered from `static/runtime/`, exactly as the site does. */
async function servePackage(runtimeDir, request) {
	const path = new URL(request.url).pathname.replace(/^\/+/, '');
	const local = path.endsWith('.gz') ? `${path}.bin` : path;
	try {
		return new Response(await readFile(join(runtimeDir, local)));
	} catch {
		return new Response('not found', { status: 404 });
	}
}

/** A seed from another toolchain is dead weight: drop it before writing this one. */
async function dropOlderSeeds(runtimeDir, file) {
	const dir = dirname(file);
	const prefix = file.slice(file.lastIndexOf('/') + 1).replace(/\d+\.\d+\.\d+.*\.tar\.gz$/, '');
	try {
		for (const name of await readdir(join(runtimeDir, dir))) {
			if (name.startsWith(prefix) && `${dir}/${name}` !== file) {
				await rm(join(runtimeDir, dir, name), { force: true });
			}
		}
	} catch {
		// No directory yet: nothing to clean.
	}
}

const verified = async (path, expected) => {
	try {
		return sha256(await readFile(path)) === expected;
	} catch {
		return false;
	}
};

/** `node scripts/warm-runtime.mjs <slug>`: rebuild that track's seed by hand. */
async function main() {
	const slug = process.argv[2];
	if (!slug) throw new Error('usage: node scripts/warm-runtime.mjs <track-slug>');
	const runner = join(ROOT, 'src/lib/tracks', slug, 'runner');
	const spec = JSON.parse(await readFile(join(runner, 'warm.json'), 'utf8'));
	const packages = JSON.parse(await readFile(join(runner, 'packages.json'), 'utf8'));
	await buildSeed({ slug, spec, packages, runtimeDir: join(ROOT, 'static/runtime') });

	const got = sha256(await readFile(join(ROOT, 'static/runtime', spec.file)));
	const tag = spec.url.split('/releases/download/')[1]?.split('/')[0] ?? '<tag>';
	console.log(`\n  sha256 ${got}`);
	console.log(`  pin:     "sha256": "${got}" in src/lib/tracks/${slug}/runner/warm.json`);
	console.log(`  publish: gh release upload ${tag} static/runtime/${spec.file} --clobber`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	main().catch((error) => {
		console.error(`warm-runtime: ${error.message}`);
		process.exit(1);
	});
}
