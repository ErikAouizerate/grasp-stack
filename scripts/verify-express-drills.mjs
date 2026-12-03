#!/usr/bin/env node
/**
 * Runs every Express drill through the sandbox harness, locally.
 *
 *   node --experimental-strip-types scripts/verify-express-drills.mjs
 *
 * The sandbox unpacks the pinned npm tree in the guest and runs the harness
 * there; this unpacks the very same tarball under a temporary directory and runs
 * the same file with the same protocol on the host. npm is never needed here:
 * the tree comes from `static/runtime/npm/`, built once by `prepare:runtime`
 * from the track's committed lockfile.
 *
 * `pnpm run check` cannot do it: the harness is a Node process importing
 * Express, not a pure function.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drillsFor, drillSource } from '../src/lib/tracks/express/drills/index.ts';
import { npmTrack, trackNpm } from './fetch-npm.mjs';

const SLUG = 'express';
const harness = fileURLToPath(
	new URL('../src/lib/tracks/express/runner/harness.mjs', import.meta.url)
);
const runtime = fileURLToPath(new URL('../static/runtime', import.meta.url));

const trees = await trackNpm();
const spec = trees[SLUG];
if (!spec) throw new Error(`${SLUG}/runner/npm.json is missing`);
await npmTrack({ slug: SLUG, spec });

// The tree the guest unpacks, unpacked here: node_modules at the root, the
// harness next to it, one run directory per drill.
const home = mkdtempSync(join(tmpdir(), 'express-verify-'));
execFileSync('tar', ['-xzf', join(runtime, spec.file), '-C', home]);
copyFileSync(harness, join(home, 'harness.mjs'));

let failed = 0;
const drills = drillsFor('fr');
try {
	for (const drill of drills) {
		const payload = JSON.stringify({ solution: drillSource(drill), examples: drill.examples });
		const output = execFileSync('node', [join(home, 'harness.mjs')], {
			input: payload,
			encoding: 'utf8',
			env: { ...process.env, EXPRESS_HOME: home }
		});
		const report = JSON.parse(output.trim().split('\n').pop() ?? '{}');
		const problems =
			report.stage !== 'ok'
				? [`exec_error: ${(report.error ?? '').split('\n')[0]}`]
				: (report.results ?? [])
						.filter((result) => result.status !== 'pass')
						.map((result) => `${result.expected} ≠ ${result.got} (${result.status})`);
		if (problems.length) {
			failed += 1;
			console.error(`${drill.id} (${drill.title}): ${problems.join('; ')}`);
		}
	}
} finally {
	rmSync(home, { recursive: true, force: true });
}

console.log(`${drills.length - failed}/${drills.length} drills pass their own examples`);
process.exit(failed ? 1 : 0);
