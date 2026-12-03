#!/usr/bin/env node
/**
 * Remove the interpreter assets from a build.
 *
 * `static/runtime/` holds ~28 MB (kernel, image, packages, vendored SDK) so that
 * `npm run dev` can serve them with Vite's own static server (range requests
 * included). It is
 * deployed separately — `PUBLIC_RUNTIME_BASE_URL` says where — so a plain
 * `npm run build` leaves them out: the result is a few megabytes of site.
 *
 * `npm run build:full` skips this step and ships one self-contained directory,
 * for a host that serves the site and its runtime from the same place.
 */
import { rm } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BUILD = join(ROOT, 'build');

for (const name of ['runtime']) {
	const path = join(BUILD, name);
	await rm(path, { recursive: true, force: true });
	console.log(
		`  ${relative(ROOT, path)} — not shipped (deploy it with the site, or set PUBLIC_RUNTIME_BASE_URL)`
	);
}
