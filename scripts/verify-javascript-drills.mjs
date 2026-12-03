#!/usr/bin/env node
/**
 * Runs every javascript drill through the sandbox harness, locally.
 *
 *   node scripts/verify-javascript-drills.mjs
 *
 * The sandbox copies `runner/harness.mjs` into the guest and runs `node` there;
 * this runs the same file with the same protocol on the host, so a drill whose
 * examples do not pass its own reference solution fails here instead of in front
 * of a reader. `pnpm run check` cannot do it: the harness is a Node process, not
 * a pure function.
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { drillsFor } from '../src/lib/tracks/javascript/drills/index.ts';
import { drillSource } from '../src/lib/tracks/javascript/drills/index.ts';

const harness = fileURLToPath(
	new URL('../src/lib/tracks/javascript/runner/harness.mjs', import.meta.url)
);

let failed = 0;
const drills = drillsFor('fr');
for (const drill of drills) {
	const payload = JSON.stringify({ solution: drillSource(drill), examples: drill.examples });
	const output = execFileSync('node', [harness], { input: payload, encoding: 'utf8' });
	const report = JSON.parse(output.trim().split('\n').pop() ?? '{}');
	const problems =
		report.stage !== 'ok'
			? [`exec_error: ${(report.error ?? '').split('\n')[0]}`]
			: (report.results ?? [])
					.filter((result) => result.status === 'fail')
					.map((result) => `${result.expected} ≠ ${result.got}`);
	if (problems.length) {
		failed += 1;
		console.error(`${drill.id} (${drill.title}): ${problems.join('; ')}`);
	}
}

console.log(`${drills.length - failed}/${drills.length} drills pass their own examples`);
process.exit(failed ? 1 : 0);
