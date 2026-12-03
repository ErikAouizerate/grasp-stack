#!/usr/bin/env node
/**
 * Proves two things about every typescript drill, on this machine.
 *
 *   node scripts/verify-typescript-drills.mjs
 *
 * 1. The answer typechecks. The sandbox holds no compiler, so `pnpm run
 *    check:types` never sees a drill body: this runs the real `tsc` (the
 *    `typescript` dev dependency) over `drillSource(drill)` with `strict: true`,
 *    exactly the settings the track documents. A body that would be rejected in
 *    an editor must not be presented as the answer.
 * 2. Its examples pass through the harness. The sandbox copies
 *    `runner/harness.mjs` into the guest and runs `node` there; this runs the
 *    same file with the same protocol on the host, so a drill whose examples do
 *    not pass its own reference solution fails here instead of in front of a
 *    reader.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { drillSource, drillsFor } from '../src/lib/tracks/typescript/drills/index.ts';

const harness = fileURLToPath(
	new URL('../src/lib/tracks/typescript/runner/harness.mjs', import.meta.url)
);

let failed = 0;
const drills = drillsFor('fr');

/** What a reader's editor would have: the track's own compiler settings. */
const options = {
	strict: true,
	target: ts.ScriptTarget.ES2022,
	module: ts.ModuleKind.ESNext,
	moduleResolution: ts.ModuleResolutionKind.Bundler,
	lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
	types: [],
	skipLibCheck: true,
	noEmit: true
};

/** Every drill source in one program, each a module so the names cannot collide. */
const dir = mkdtempSync(join(tmpdir(), 'grasp-ts-drills-'));
const files = drills.map((drill) => {
	const path = join(dir, `${drill.id}.ts`);
	writeFileSync(path, `${drillSource(drill)}\nexport {};\n`);
	return path;
});

const program = ts.createProgram(files, options);
for (const diagnostic of ts.getPreEmitDiagnostics(program)) {
	if (!diagnostic.file || !diagnostic.file.fileName.startsWith(dir)) continue;
	const id = diagnostic.file.fileName.slice(dir.length + 1, -3);
	const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ');
	failed += 1;
	console.error(`${id}: TS${diagnostic.code} ${message}`);
}
rmSync(dir, { recursive: true, force: true });

for (const drill of drills) {
	const payload = JSON.stringify({ solution: drillSource(drill), examples: drill.examples });
	const output = execFileSync('node', ['--no-warnings', harness], {
		input: payload,
		encoding: 'utf8'
	});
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

console.log(`${drills.length} drills typecheck and pass their own examples`);
process.exit(failed ? 1 : 0);
