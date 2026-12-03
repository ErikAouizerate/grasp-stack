#!/usr/bin/env node
/**
 * Check the bash drills the way the guest runs them.
 *
 *   node scripts/verify-bash-drills.mjs           every theme
 *   node scripts/verify-bash-drills.mjs boucles   one theme
 *
 * Not part of `pnpm run check`, which must stay runnable without a system
 * `bash` and `jq`; run it after touching a drill, or when the toolchain moves.
 *
 * For every drill of `<repo-root>/src/lib/tracks/bash/drills/<theme>.ts`:
 * - renders the token answer and compares it with `solution` exactly, because
 *   the drills page executes what the tokens rebuild;
 * - runs every example through the track's own `harness.sh`, in a temporary
 *   directory, exactly like the kernel (`bash harness.sh`, payload on stdin).
 *
 * The harness needs `jq`, as in the guest: it reads the JSON payload with it.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const track = `${root}/src/lib/tracks/bash`;
const base = pathToFileURL(`${track}/drills/`).href;
const helpers = await import(`${base}index.ts`);
const harness = `${track}/runner/harness.sh`;

const asked = process.argv[2];
const themes = asked
	? [asked]
	: readdirSync(`${track}/drills`)
			.filter((name) => name.endsWith('.ts') && name !== 'helpers.ts' && name !== 'index.ts')
			.map((name) => name.slice(0, -3));

/** The guest keeps the harness in its working directory; so does a local run. */
const work = mkdtempSync(join(tmpdir(), 'grasp-bash-'));
const script = join(work, 'harness.sh');
copyFileSync(harness, script);

/** One harness run: the report it printed, or the failure that stopped it. */
const run = (solution, examples) => {
	try {
		const stdout = execFileSync('bash', [script], {
			cwd: work,
			input: JSON.stringify({ solution, examples }),
			encoding: 'utf8',
			stdio: ['pipe', 'pipe', 'pipe']
		});
		return { report: JSON.parse(stdout.trim().split('\n').pop() ?? '') };
	} catch (thrown) {
		return { error: thrown.stderr || String(thrown) };
	}
};

let failures = 0;
const fail = (drill, message) => {
	failures += 1;
	console.error(`✗ ${drill.title?.fr ?? drill.title}: ${message}`);
};

try {
	for (const theme of themes) {
		const module = await import(`${base}${theme}.ts`);
		for (const drill of module.drills) {
			const rendered = helpers.renderTokens(drill.answer);
			const solution = helpers.drillSolution(drill);
			if (!drill.solution) fail(drill, 'no `solution`: the tokens are the reference');
			if (rendered !== solution) {
				fail(drill, `tokens render "${rendered}" but the solution is "${solution}"`);
			}
			if (
				drill.decoys.some(
					(decoy) => helpers.normalizeCode(decoy) === helpers.normalizeCode(solution)
				)
			) {
				fail(drill, 'a decoy normalises to the solution');
			}
			if (!drill.examples.length) fail(drill, 'no example');

			// The drills page wraps the assembled body in the function the signature
			// opens; the reference solution goes through the same door.
			const { report, error } = run(helpers.drillSource(drill), drill.examples);
			if (error) {
				fail(drill, `harness failed: ${error.trim().split('\n')[0]}`);
				continue;
			}
			if (report.stage !== 'ok') {
				fail(drill, `the reference solution does not run:\n${report.error}`);
				continue;
			}
			for (const [index, result] of (report.results ?? []).entries()) {
				if (result.status === 'fail') {
					fail(
						drill,
						`example [${JSON.stringify(drill.examples[index][0])}] → got ${JSON.stringify(result.got)}, expected ${JSON.stringify(result.expected)}`
					);
				}
			}
		}
		console.log(
			failures
				? `\n${failures} problème(s) dans ${theme}`
				: `\n${module.drills.length} drills ${theme} OK`
		);
	}
} finally {
	rmSync(work, { recursive: true, force: true });
}

process.exit(failures ? 1 : 0);
