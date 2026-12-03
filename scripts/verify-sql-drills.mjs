#!/usr/bin/env node
/**
 * Check the SQL drills the way the sandbox runs them.
 *
 *   node scripts/verify-sql-drills.mjs            every theme
 *   node scripts/verify-sql-drills.mjs jointures  one theme
 *
 * Not part of `pnpm run check`, which must stay runnable without a system
 * `sqlite3`; run it after touching a drill, or when the engine moves.
 *
 * For every drill of `<repo-root>/src/lib/tracks/sql/drills/<theme>.ts`:
 * - renders the token answer and compares it with `solution` (when present);
 * - runs every example (`[setup, expected]`) through the real `sqlite3` on this
 *   machine, exactly like the kernel does in the guest (`.nullvalue NULL`,
 *   `-batch :memory:`), and compares the printed rows with the expected ones.
 *
 * `-- <note>` means "no verdict", `error: …` means the script must fail with
 * that message.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const base = pathToFileURL(`${root}/src/lib/tracks/sql/drills/`).href;
const helpers = await import(`${base}helpers.ts`);

const asked = process.argv[2];
const themes = asked
	? [asked]
	: readdirSync(`${root}/src/lib/tracks/sql/drills`)
			.filter((name) => name.endsWith('.ts') && name !== 'helpers.ts' && name !== 'index.ts')
			.map((name) => name.slice(0, -3));

/** Same rule as the kernel: the setup goes after the declared data, before the query. */
const withSetup = (source, setup) => {
	if (!setup) return source;
	const at = source.indexOf('-- data');
	if (at < 0) return `${setup}\n${source}`;
	const cut = at + '-- data'.length;
	return `${source.slice(0, cut)}\n${setup}${source.slice(cut)}`;
};

/** One `sqlite3` run, its stdout and its failure, if any. */
const run = (script) => {
	try {
		const out = execFileSync('sqlite3', ['-batch', ':memory:'], {
			input: script,
			encoding: 'utf8',
			stdio: ['pipe', 'pipe', 'pipe']
		});
		return { out, error: '', code: 0 };
	} catch (thrown) {
		return {
			out: thrown.stdout ?? '',
			error: thrown.stderr ?? String(thrown),
			code: thrown.status ?? 1
		};
	}
};

const normalize = (text) =>
	text
		.split('\n')
		.map((line) => line.trimEnd())
		.join('\n')
		.trim();

let failures = 0;
const fail = (drill, message) => {
	failures += 1;
	console.error(`✗ ${drill.title?.fr ?? drill.title}: ${message}`);
};

for (const theme of themes) {
	const module = await import(`${base}${theme}.ts`);
	for (const drill of module.drills) {
		const rendered = helpers.renderTokens(drill.answer);
		const solution = helpers.drillSolution(drill);
		if (!drill.solution) fail(drill, 'no `solution`: the tokens are the reference');
		if (normalize(rendered) !== normalize(solution)) {
			fail(drill, `tokens render "${rendered}" but the solution is "${solution}"`);
		}
		if (
			drill.decoys.some((decoy) => helpers.normalizeCode(decoy) === helpers.normalizeCode(solution))
		) {
			fail(drill, 'a decoy normalises to the solution');
		}
		if (!drill.examples.length) fail(drill, 'no example');

		for (const [setup, expected] of drill.examples) {
			const script = ['.nullvalue NULL', withSetup(helpers.drillSource(drill), setup)].join('\n');
			const { out, error, code } = run(script);
			const got = code === 0 ? normalize(out) : `error: ${normalize(error)}`;
			const want = normalize(expected);
			const status = want.startsWith('--') ? 'manual' : got === want ? 'pass' : 'fail';
			if (status === 'fail') {
				fail(
					drill,
					`example [${JSON.stringify(setup)}] → got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`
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
process.exit(failures ? 1 : 0);
