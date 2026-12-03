#!/usr/bin/env node
/**
 * Produces the runtime assets a track cannot download: the Go build cache.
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
 *     "cache": "/tmp/gocache",                the directory the toolchain fills
 *     "add": "go",                            the apk names to install first
 *     "program": ["package main", …] }        what to compile to fill the cache
 *
 * The guest boots here, in Node, from exactly the files the browser would
 * download (`static/runtime/`, served as the apk mirror), and the tarball it
 * writes is what the site then serves. A track without a `warm.json` skips this
 * entirely.
 */
import { mkdir, readFile, readdir, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createKernel, fetchRoutes, nodeFs } from 'unkernel/node';

const HOST = 'dl-cdn.alpinelinux.org';
const APK_DIR = 'alpine/v3.24';
/** A cold toolchain needs about five minutes; its install and the boot, more. */
const BUILD_TIMEOUT_MS = 1_200_000;

/**
 * Generate a track's seed unless the file is already there. Returns the path
 * relative to `static/runtime/`.
 */
export async function warmTrack({ slug, spec, packages, runtimeDir, run = console.log }) {
	const target = join(runtimeDir, spec.file);
	const name = spec.file.slice(spec.file.lastIndexOf('/') + 1);
	await dropOlderSeeds(runtimeDir, spec.file);
	if (await exists(target)) {
		run(`  ${slug}: ${spec.file} (already generated)`);
		return spec.file;
	}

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

const exists = async (path) => {
	try {
		await stat(path);
		return true;
	} catch {
		return false;
	}
};
