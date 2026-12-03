#!/usr/bin/env node
/**
 * Runs every go drill through the sandbox harness, locally.
 *
 *   node --experimental-strip-types scripts/verify-go-drills.mjs
 *
 * The sandbox compiles `runner/harness.go` inside the guest and feeds it the
 * same protocol; this builds the same file with the host's Go and runs it, so a
 * drill whose examples do not pass its own reference solution fails here instead
 * of in front of a reader. `pnpm run check` cannot do it: a verdict needs a
 * compiler.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drillSource, drillsFor } from '../src/lib/tracks/go/drills/index.ts';

const harnessGo = fileURLToPath(new URL('../src/lib/tracks/go/runner/harness.go', import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'go-drills-'));
const harness = join(work, 'harness');

try {
	execFileSync('go', ['build', '-o', harness, harnessGo], { stdio: 'inherit' });

	let failed = 0;
	const drills = drillsFor('fr');
	for (const drill of drills) {
		const payload = JSON.stringify({ solution: drillSource(drill), examples: drill.examples });
		const output = execFileSync(harness, [], { input: payload, encoding: 'utf8' });
		const report = JSON.parse(output.trim().split('\n').pop() ?? '{}');
		const problems =
			report.stage !== 'ok'
				? [`exec_error: ${(report.error ?? '').split('\n')[0]}`]
				: (report.results ?? [])
						.filter((result) => result.status === 'fail')
						.map((result) => `«${result.expected}» ≠ «${result.got}»`);
		if (problems.length) {
			failed += 1;
			console.error(`${drill.id} (${drill.title}): ${problems.join('; ')}`);
		}
	}

	console.log(`${drills.length - failed}/${drills.length} drills pass their own examples`);
	process.exitCode = failed ? 1 : 0;
} finally {
	rmSync(work, { recursive: true, force: true });
}
