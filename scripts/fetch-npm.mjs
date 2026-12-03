#!/usr/bin/env node
/**
 * Builds a track's npm tree: the packages a framework track installs in the
 * guest, as one deterministic tarball.
 *
 *   src/lib/tracks/<slug>/runner/npm.json     what to install, and the pin
 *   src/lib/tracks/<slug>/runner/package.json its dependency list
 *   src/lib/tracks/<slug>/runner/package-lock.json
 *                                             the resolved tree, committed:
 *                                             same versions, same integrity
 *                                             hashes on every machine
 *
 * npm is not an apk, so the guest cannot install these packages itself: the
 * site serves the tree the way it serves the `.apk` files, and the guest only
 * unpacks it. The tarball is built here, once, at `prepare:runtime`:
 *
 *     { "file": "npm/express-5.3.0.tar.gz",   path under static/runtime/, the
 *                                             name carries the version
 *       "sha256": "…" }                       what that file must hash to
 *
 * The archive is byte-for-byte reproducible — entries sorted, owner and mtime
 * zeroed, gzip without name or timestamp — so the pin means something on a
 * machine that never had the tree. A registry that changed a version under the
 * lock, or a new lock, produces a different hash and this script stops with the
 * new one to pin; it never silently ships a tree nobody vouched for.
 *
 * Normalising the archive takes **GNU tar** (`--sort`, `--mtime`); BSD tar, the
 * default on macOS, does not have them. `brew install gnu-tar` and run it as
 * `tar` if `prepare:runtime` ever has to build the tree there: an already
 * verified tree is never rebuilt, so only a fresh checkout is affected.
 *
 * Run by `scripts/fetch-runtime.mjs`; `node scripts/fetch-npm.mjs` alone does
 * the same job outside it.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const RUNTIME = join(ROOT, 'static/runtime');
const TRACKS = join(ROOT, 'src/lib/tracks');

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** Every track's npm descriptor, keyed by slug: a track without one has no npm tree. */
export async function trackNpm() {
	const out = {};
	for (const slug of await readdir(TRACKS)) {
		if (!(await stat(join(TRACKS, slug))).isDirectory()) continue;
		try {
			out[slug] = JSON.parse(await readFile(join(TRACKS, slug, 'runner/npm.json'), 'utf8'));
		} catch (error) {
			if (error.code !== 'ENOENT') throw error;
		}
	}
	return out;
}

async function verified(path, expected) {
	try {
		return sha256(await readFile(path)) === expected;
	} catch {
		return false;
	}
}

/**
 * Install the committed lockfile in a temporary directory, then archive the tree
 * deterministically. The caller pins the result.
 */
async function build({ slug, spec, run }) {
	const source = join(TRACKS, slug, 'runner');
	const work = await mkdtemp(join(tmpdir(), `grasp-npm-${slug}-`));
	try {
		for (const name of ['package.json', 'package-lock.json']) {
			await writeFile(join(work, name), await readFile(join(source, name)));
		}
		run(`  ${slug}: npm ci ...`);
		execFileSync(
			'npm',
			['ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund', '--silent'],
			{ cwd: work, stdio: 'inherit' }
		);

		// Sorted, ownerless, timeless: the same tree is the same file everywhere.
		let tar;
		try {
			tar = execFileSync(
				'tar',
				[
					'--sort=name',
					'--owner=0',
					'--group=0',
					'--numeric-owner',
					'--mtime=@0',
					'-cf',
					'-',
					'node_modules'
				],
				{ cwd: work, maxBuffer: 64 << 20 }
			);
		} catch (error) {
			throw new Error(
				`GNU tar is required to normalise the tree (--sort, --mtime); this tar refused: ` +
					`${(error.stderr ?? '').toString().trim().split('\n')[0] || error.message}. ` +
					`On macOS install gnu-tar and put it first as tar.`,
				{ cause: error }
			);
		}
		const gzip = execFileSync('gzip', ['-9', '-n'], { input: tar, maxBuffer: 64 << 20 });
		const target = join(RUNTIME, spec.file);
		await mkdir(dirname(target), { recursive: true });
		await writeFile(target, gzip);
		return gzip;
	} finally {
		await rm(work, { recursive: true, force: true });
	}
}

/**
 * Make sure a track's npm tree is in `static/runtime/` and matches its pin.
 * Returns the file path, for the manifest.
 */
export async function npmTrack({ slug, spec, runtimeDir = RUNTIME, run = console.log }) {
	if (!spec.sha256) throw new Error(`${slug}: npm.json has no sha256 pin`);
	const target = join(runtimeDir, spec.file);
	if (await verified(target, spec.sha256)) {
		run(`  ${slug}: ${spec.file}`);
		return spec.file;
	}

	const bytes = await build({ slug, spec, run });
	const got = sha256(bytes);
	if (got !== spec.sha256) {
		await rm(target, { force: true });
		throw new Error(
			`${slug}: ${spec.file} hashes to ${got}, npm.json pins ${spec.sha256}. ` +
				`A changed lock, a registry that moved a version, or a different npm/tar ` +
				`(${process.version}, ${execFileSync('tar', ['--version'], { encoding: 'utf8' }).split('\n')[0]}): ` +
				`check the diff, then pin ${got}.`
		);
	}
	run(`  ${slug}: ${spec.file} ... ${(bytes.length / 1e6).toFixed(1)} MB`);
	return spec.file;
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const trees = await trackNpm();
	for (const [slug, spec] of Object.entries(trees)) {
		const file = await npmTrack({ slug, spec });
		console.log(`  ${relative(RUNTIME, join(RUNTIME, file))}`);
	}
}
