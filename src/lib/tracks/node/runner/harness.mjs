#!/usr/bin/env node
/**
 * Runs a drill's examples against a candidate solution.
 *
 * The same file is used twice: the sandbox copies it into the guest at
 * /tmp/node-drills/harness.mjs and runs it there, and a local run does the same.
 * One implementation, so a drill behaves the same in both places.
 *
 * Protocol, one JSON object on stdin, one JSON line on stdout — the contract the
 * other tracks share:
 *
 *     in : {"solution": "<source>", "examples": [[expr, expected], ...]}
 *     out: {"stage": "ok", "output": "<what the solution printed>",
 *           "results": [{"status": "pass" | "fail" | "manual",
 *                        "got": "...", "expected": "..."}]}
 *          {"stage": "exec_error", "error": "<stack>", "output": "..."}
 *
 * A Node drill is an ES module, not an expression in a bare context: the
 * solution may import, `await` at its top level, read the filesystem or leave a
 * timer running. So the harness does not interpret anything itself — it writes
 * one module (grading helpers, then the solution, then one probe per example),
 * imports it, and reads back the report the module wrote. An example is an
 * expression, awaited before grading, so a drill can return a promise; the
 * report goes to a file, so the solution's own stdout cannot interleave with it.
 *
 * "manual" means the expected value is a note rather than a Node value ("the
 * file is created"), so the actual result is shown and left to the reader.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** What the page shows under "imports loaded automatically": there are none. */
const PRELUDE = `// Node.js: the answer is the body of an ES module, so \`import\` works at the
// top level and \`await\` too. \`require\` does not exist (use createRequire), and
// the node: modules, Buffer, process, timers and streams are the real ones.`;

/** Expected values that are not JSON, but are still JavaScript values. */
const SPECIAL = new Set(['undefined', 'NaN', 'Infinity', '-Infinity', '-0']);
const EXCEPTION = /(?:^|\\w)Error$/;

/**
 * The helpers every generated program starts with: the printed form of a
 * value, the grading rules, and the console the solution writes to. A copy of
 * `show`/`grade` also lives here, for the harness itself — the program is the
 * authority, this is only what its report is read back with.
 */
const HELPERS = String.raw`
const __RESULTS = [];
const __LINES = [];
const __SPECIAL = new Set(['undefined', 'NaN', 'Infinity', '-Infinity', '-0']);
const __EXCEPTION = /(?:^|\w)Error$/;

/** The printed form of a value: JSON for structures, exact spelling for the rest. */
function __show(value) {
	if (value === undefined) return 'undefined';
	if (value === null) return 'null';
	const type = typeof value;
	if (type === 'string') return JSON.stringify(value);
	if (type === 'number') {
		if (Object.is(value, -0)) return '-0';
		if (Number.isNaN(value)) return 'NaN';
		if (!Number.isFinite(value)) return value > 0 ? 'Infinity' : '-Infinity';
		return String(value);
	}
	if (type === 'bigint') return value + 'n';
	if (type === 'boolean') return String(value);
	if (type === 'symbol') return String(value);
	if (type === 'function') return '[Function: ' + (value.name || 'anonymous') + ']';
	try {
		const json = JSON.stringify(value);
		return json === undefined ? String(value) : json;
	} catch {
		return String(value);
	}
}

function __isLiteral(text) {
	if (__SPECIAL.has(text)) return true;
	try {
		JSON.parse(text);
		return true;
	} catch {
		return false;
	}
}

function __sameNumber(got, expected) {
	if (!/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(expected)) return false;
	const left = Number(got);
	const right = Number(expected);
	if (!Number.isFinite(left) || !Number.isFinite(right)) return false;
	return Math.abs(left - right) <= 1e-9 * Math.max(1, Math.abs(right));
}

function __grade(value, expected) {
	const got = __show(value);
	if (got === expected) return { status: 'pass', got, expected };
	if (__sameNumber(got, expected)) return { status: 'pass', got, expected };
	return { status: __isLiteral(expected) ? 'fail' : 'manual', got, expected };
}

function __thrown(error, expected) {
	const name = error?.name ?? 'Error';
	const got = error?.message ? name + ': ' + error.message : name;
	const passes = __EXCEPTION.test(expected) && (expected === name || expected === 'Error');
	return { status: passes ? 'pass' : 'fail', got, expected };
}

const __capture = (...args) => {
	__LINES.push(args.map((arg) => (typeof arg === 'string' ? arg : __show(arg))).join(' '));
};
globalThis.console = {
	log: __capture,
	info: __capture,
	warn: __capture,
	error: __capture,
	debug: __capture
};
`;

/** The report a program wrote, read back by the harness. */
function report(path) {
	try {
		return JSON.parse(readFileSync(path, 'utf8'));
	} catch {
		return { stage: 'ok', output: '', results: [] };
	}
}

/**
 * A generated program: helpers, the solution, one probe per example, and a flush
 * bound to the process exit so a solution that throws or exits early still hands
 * back what it printed and what was already graded.
 */
function program(solution, examples, resultPath) {
	const probes = examples
		.map(([expression, expected]) => {
			const want = JSON.stringify(expected);
			// An expression is awaited; a statement is run in its own async body.
			const body = isExpression(expression)
				? `__RESULTS.push(__grade(await (${expression}), ${want}));`
				: `__LINES.push('');\n__RESULTS.push(__grade(await (async () => { ${expression} })(), ${want}));`;
			return `try {\n${body}\n} catch (error) {\n__RESULTS.push(__thrown(error, ${want}));\n}`;
		})
		.join('\n');

	return [
		`import { writeFileSync } from 'node:fs';`,
		`const __RESULT_PATH = ${JSON.stringify(resultPath)};`,
		HELPERS,
		`const __flush = () => {`,
		`\ttry {`,
		`\t\twriteFileSync(__RESULT_PATH, JSON.stringify({`,
		`\t\t\tstage: 'ok',`,
		`\t\t\toutput: __LINES.length ? __LINES.join('\\n') + '\\n' : '',`,
		`\t\t\tresults: __RESULTS`,
		`\t\t}));`,
		`\t} catch {}`,
		`};`,
		`process.on('exit', __flush);`,
		solution,
		probes,
		`__flush();`,
		''
	].join('\n');
}

/**
 * True when the example parses as an expression in an async context. `await` is
 * only legal there, so the probe is parsed inside an async arrow rather than by
 * trying `eval`, which would already have run it.
 */
function isExpression(text) {
	try {
		// eslint-disable-next-line no-new-func -- parsing only, never called
		new Function(`return (async () => (${text}))`);
		return true;
	} catch {
		return false;
	}
}

function emit(result) {
	writeFileSync(1, `${JSON.stringify(result)}\n`);
	return 0;
}

async function main() {
	if (process.argv.includes('--prelude')) {
		writeFileSync(1, PRELUDE);
		return 0;
	}

	const payload = JSON.parse(readFileSync(0, 'utf8'));
	const dir = mkdtempSync(join(tmpdir(), 'node-drill-'));
	const resultPath = join(dir, 'result.json');
	const programPath = join(dir, 'program.mjs');
	writeFileSync(programPath, program(payload.solution, payload.examples, resultPath));

	try {
		await import(pathToFileURL(programPath).href);
	} catch (error) {
		// The module threw before its probes ran: what it flushed is still read.
		const flushed = report(resultPath);
		rmSync(dir, { recursive: true, force: true });
		return emit({
			stage: 'exec_error',
			error: error?.stack ?? String(error),
			output: flushed.output ?? ''
		});
	}

	const result = report(resultPath);
	rmSync(dir, { recursive: true, force: true });
	return emit(result);
}

process.exitCode = await main();
// A drill may leave a timer or a socket open: the report is written, the process
// must not wait for the event loop to drain.
process.exit(process.exitCode ?? 0);
