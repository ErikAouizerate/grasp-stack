#!/usr/bin/env node
/**
 * Check the Django drills the way the guest runs them.
 *
 *   node scripts/verify-django-drills.mjs            every theme
 *   node scripts/verify-django-drills.mjs relations one theme
 *
 * Not part of `pnpm run check`, which must stay runnable without a system
 * `python3`; run it after touching a drill, or when Django moves.
 *
 * For every drill of `<repo-root>/src/lib/tracks/django/drills/<theme>.ts`:
 * - checks the two hints and the reference solution are there;
 * - runs every example through `python3` and the track's own `harness.py`, in a
 *   temporary directory holding the guest's project, exactly like the kernel —
 *   same models, same fixtures, same rollback per example.
 *
 * This machine needs Django, in the same major version the guest installs
 * (`apk add py3-django`): without it the script stops and says so, rather than
 * reporting a pass it did not earn.
 *
 * `-- <note>` means "no verdict", a value means the example must return it, and
 * an expected exception name (`DoesNotExist`, `IntegrityError`) means the
 * example must raise it.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const track = `${root}/src/lib/tracks/django`;
const base = pathToFileURL(`${track}/drills/`).href;
const helpers = await import(`${base}helpers.ts`);
const harness = `${track}/runner/harness.py`;
const project = `${track}/runner/project`;

/** The guest installs Django 5.2; a host Django 6 would grade something else. */
try {
	const version = execFileSync('python3', ['-c', 'import django; print(django.get_version())'], {
		encoding: 'utf8'
	}).trim();
	if (!version.startsWith('5.2')) {
		console.error(`Django ${version} on this machine, the guest runs 5.2 (py3-django)`);
		process.exit(1);
	}
	console.log(`Django ${version}`);
} catch {
	console.error('Django is not importable by python3: pip install "django>=5.2,<5.3"');
	process.exit(1);
}

const asked = process.argv[2];
const all = readdirSync(`${track}/drills`)
	.filter((name) => name.endsWith('.ts') && name !== 'helpers.ts' && name !== 'index.ts')
	.map((name) => name.slice(0, -3));
const themes = asked ? [asked] : all;

/**
 * The guest writes the project next to the harness and runs with the project as
 * its working directory, so a local run needs the same layout.
 */
const work = mkdtempSync(join(tmpdir(), 'grasp-django-'));
for (const name of ['__init__.py', 'models.py', 'seed.py']) {
	const source = join(project, 'shop', name);
	const target = join(work, 'project', 'shop', name);
	mkdirSync(dirname(target), { recursive: true });
	writeFileSync(target, readFileSync(source));
}
writeFileSync(join(work, 'harness.py'), readFileSync(harness));
console.log(`fixtures in ${relative(root, work) || work}`);

/** One harness run: the report it printed, or the failure that stopped it. */
const run = (solution, examples) => {
	try {
		const stdout = execFileSync('python3', [join(work, 'harness.py')], {
			cwd: join(work, 'project'),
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
				// `manual` means the expected value is not a literal: the page shows
				// the actual result and gives no verdict, so the drill grades nothing.
				// A note (an expected value starting with `--`) is the one exception.
				if (result.status === 'manual' && !result.expected.startsWith('--')) {
					fail(
						drill,
						`example [${JSON.stringify(drill.examples[index][0])}] has no verdict: expected ${JSON.stringify(result.expected)} is not a literal, got ${JSON.stringify(result.got)}`
					);
					continue;
				}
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
} finally {
	rmSync(work, { recursive: true, force: true });
}

process.exit(failures ? 1 : 0);
