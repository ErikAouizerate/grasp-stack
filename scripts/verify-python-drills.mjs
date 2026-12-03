#!/usr/bin/env node
/**
 * Check the Python drills the way the guest runs them.
 *
 *   node scripts/verify-python-drills.mjs            every theme
 *   node scripts/verify-python-drills.mjs fonctions  one theme
 *
 * Not part of `pnpm run check`, which must stay runnable without a system
 * `python3`; run it after touching a drill, or when the interpreter moves.
 *
 * For every drill of `<repo-root>/src/lib/tracks/python/drills/<theme>.ts`:
 * - checks the two hints and the reference solution are there;
 * - runs every example through `python3` and the track's own `harness.py`, in a
 *   temporary directory holding the guest's fixtures, exactly like the kernel.
 *   The `numpy` and `pandas` themes need those packages on this machine; without
 *   them the script says so and runs the other themes.
 *
 * `-- <note>` means "no verdict", a `NameError`-style value means the example
 * must raise that exception (`error: …` is not used here: the harness compares
 * the exception name).
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const track = `${root}/src/lib/tracks/python`;
const base = pathToFileURL(`${track}/drills/`).href;
const helpers = await import(`${base}helpers.ts`);
const harness = `${track}/runner/harness.py`;
const fixtures = JSON.parse(readFileSync(`${track}/runner/fixtures.json`, 'utf8'));

const asked = process.argv[2];
const all = readdirSync(`${track}/drills`)
	.filter((name) => name.endsWith('.ts') && name !== 'helpers.ts' && name !== 'index.ts')
	.map((name) => name.slice(0, -3));
/**
 * The `numpy` and `pandas` themes run in the sandbox (the guest installs both),
 * so they are verified here too — when this machine has the package. Without it
 * the theme is named and skipped rather than silently left unchecked.
 */
const missing = ['numpy', 'pandas'].filter((name) => {
	try {
		execFileSync('python3', ['-c', `import ${name}`], { stdio: 'ignore' });
		return false;
	} catch {
		return true;
	}
});
for (const theme of missing) console.warn(`- ${theme} : paquet absent ici, thème ignoré`);
const themes = asked ? [asked] : all.filter((theme) => !missing.includes(theme));

/**
 * The guest writes the fixtures to its working directory and the drills read
 * them by relative path (`a.txt`, `data.json`): a local run needs the same
 * files, so the harness gets a throwaway copy.
 */
const work = mkdtempSync(join(tmpdir(), 'grasp-python-'));
for (const [path, content] of Object.entries(fixtures)) {
	const target = join(work, path);
	if (content === null) {
		mkdirSync(target, { recursive: true });
		continue;
	}
	mkdirSync(dirname(target), { recursive: true });
	writeFileSync(target, content);
}

/** One harness run: the report it printed, or the failure that stopped it. */
const run = (solution, examples) => {
	try {
		const stdout = execFileSync('python3', [harness], {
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
		const before = failures;
		const module = await import(`${base}${theme}.ts`);
		for (const drill of module.drills) {
			if (!drill.solution) fail(drill, 'no `solution`: the reference is empty');
			if (drill.hints.length !== 2) fail(drill, `${drill.hints.length} hints, expected 2`);
			if (!drill.examples.length) fail(drill, 'no example');

			// The drills page wraps the assembled answer in the drill's signature
			// before running it; the reference solution goes through the same door.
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
			failures > before
				? `\n${failures - before} problème(s) dans ${theme}`
				: `\n${module.drills.length} drills ${theme} OK`
		);
	}
	if (missing.length && !asked) {
		console.log(`\nignorés (paquet absent de cette machine) : ${missing.join(', ')}`);
	}
} finally {
	rmSync(work, { recursive: true, force: true });
}

process.exit(failures ? 1 : 0);
