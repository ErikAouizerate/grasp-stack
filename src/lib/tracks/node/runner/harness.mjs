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
 *
 * `--serve` is how the sandbox runs it: one request per line on stdin, one
 * answer per line on stdout, so node is paid once per page instead of once per
 * drill. Every run still generates and imports its own program module, and that
 * module drops its report when it ends, because the ESM cache holds it for the
 * life of the session. Without it, the same file grades one drill and exits —
 * the mode `pnpm run verify:node` uses.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';

/** What the page shows under "imports loaded automatically": there are none. */
const PRELUDE = `// Node.js: the answer is the body of an ES module, so \`import\` works at the
// top level and \`await\` too. \`require\` does not exist (use createRequire), and
// the node: modules, Buffer, process, timers and streams are the real ones.`;

/**
 * The helpers every generated program starts with: the printed form of a
 * value, the grading rules, and the console the solution writes to. The program
 * owns the grading; the harness only reads its report back.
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
	// An expected exception name and no exception: the example failed.
	if (__EXCEPTION.test(expected)) return { status: 'fail', got, expected };
	return { status: __isLiteral(expected) ? 'fail' : 'manual', got, expected };
}

function __thrown(error, expected) {
	const name = error?.name ?? 'Error';
	const got = error?.message ? name + ': ' + error.message : name;
	const passes = __EXCEPTION.test(expected) && (expected === name || expected === 'Error');
	return { status: passes ? 'pass' : 'fail', got, expected };
}

/**
 * The console the solution writes to: util.format is what console.log itself
 * uses, so an object is inspected the way a terminal shows it, and the other
 * console methods stay the real ones. Every line is flushed at once: a solution
 * that throws at its top level still hands back what it printed.
 */
const __capture = (...args) => {
	__LINES.push(__format(...args));
	__flush();
};
globalThis.console = {
	...console,
	log: __capture,
	info: __capture,
	warn: __capture,
	error: __capture,
	debug: __capture
};

/** Write the report as it stands: the file is the run, even if the run stops. */
function __flush(done = false) {
	try {
		__writeReport(
			__RESULT_PATH,
			JSON.stringify({
				stage: 'ok',
				done,
				output: __LINES.length ? __LINES.join('\n') + '\n' : '',
				results: __RESULTS
			})
		);
	} catch {}
}

/*
 * The report is flushed when the process goes away, so a solution that calls
 * process.exit() still answers. Registered here, then removed by the program's
 * last line: a served session runs the program once per drill, and a listener
 * left behind would flush a run that is over.
 */
const __flushOnExit = () => __flush();
process.on('exit', __flushOnExit);
`;

/** The report a program wrote, read back by the harness. */
function readReport(path) {
	try {
		return JSON.parse(readFileSync(path, 'utf8'));
	} catch {
		return { stage: 'ok', output: '', results: [] };
	}
}

/**
 * A generated program: helpers, the solution, then one probe per example.
 *
 * The solution stays at the top level of the module — it exports a function,
 * and an `export` inside a block would not parse — so it cannot be wrapped in a
 * `try`: instead every probe and every printed line flushes the report, and a
 * solution that throws at its top level is caught by the harness, which reads
 * what was already on disk. The same file survives a solution calling
 * `process.exit`.
 */
function program(solution, examples, resultPath) {
	const probes = examples
		.map(([expression, expected]) => {
			const want = JSON.stringify(expected);
			// An expression is awaited; a statement runs in its own async body.
			const body = isExpression(expression)
				? `__RESULTS.push(__grade(await (${expression}), ${want}));`
				: `__RESULTS.push(__grade(await (async () => { ${expression} })(), ${want}));`;
			return `try {\n${body}\n} catch (error) {\n__RESULTS.push(__thrown(error, ${want}));\n}\n__flush();`;
		})
		.join('\n');

	return [
		`import { writeFileSync as __writeReport } from 'node:fs';`,
		`import { format as __format } from 'node:util';`,
		`const __RESULT_PATH = ${JSON.stringify(resultPath)};`,
		HELPERS,
		solution,
		probes,
		`__flush(true);`,
		// The module stays in the ESM cache for the whole session: emptying the
		// report here releases the output a served run would otherwise keep alive,
		// and the exit hook of a run that is over goes with it.
		`try { __RESULTS.length = 0; __LINES.length = 0; process.removeListener('exit', __flushOnExit); } catch {}`,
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
		new Function(`return (async () => (${text}))`);
		return true;
	} catch {
		return false;
	}
}

function emit(result) {
	// A leading newline, so a solution that wrote to stdout without one cannot
	// glue its text to the protocol line the kernel reads last.
	writeFileSync(1, `\n${JSON.stringify(result)}\n`);
}

let workdir = null;
let resultPath = null;
let emitted = false;

/**
 * The solution may stop the process itself (`process.exit`, taught by the
 * `process` theme). Importing the program then never resolves: the report is
 * read from disk, where every probe already flushed it, and the run is reported
 * as what it was — a solution that killed the interpreter.
 */
process.on('exit', () => {
	if (emitted || !workdir) return;
	const flushed = readReport(resultPath);
	emit(
		flushed.done
			? flushed
			: {
					stage: 'exec_error',
					error: 'the solution stopped the process before the last example',
					output: flushed.output ?? '',
					results: flushed.results ?? []
				}
	);
	rmSync(workdir, { recursive: true, force: true });
	workdir = null;
});

/**
 * One drill, in this process: a fresh workdir and a fresh program module, so
 * neither the report nor the globals of a run are seen by the next drill.
 */
async function runOnce(payload) {
	workdir = mkdtempSync(join(tmpdir(), 'node-drill-'));
	resultPath = join(workdir, 'result.json');
	const programPath = join(workdir, 'program.mjs');
	writeFileSync(programPath, program(payload.solution, payload.examples, resultPath));

	let failed = false;
	try {
		await import(pathToFileURL(programPath).href);
	} catch (error) {
		// The module threw: what it flushed before the throw is still reported.
		const flushed = readReport(resultPath);
		emit({
			stage: 'exec_error',
			error: error?.stack ?? String(error),
			output: flushed.output ?? '',
			results: flushed.results ?? []
		});
		failed = true;
	}

	if (!failed) {
		const result = readReport(resultPath);
		emit(
			result.stage === 'ok' && !result.done
				? { ...result, stage: 'exec_error', error: 'the run ended before the last example' }
				: result
		);
	}

	rmSync(workdir, { recursive: true, force: true });
	workdir = null;
	return 0;
}

/**
 * The run's own heap, after which the session steps aside: the kernel respawns
 * it on the next request, and imported programs that cannot leave the ESM cache
 * cost one re-warm instead of a page that slows down run after run.
 */
const HEAP_LIMIT = 384 * 1024 * 1024;

/** One request per line, one answer per line: see `runtime/session.ts`. */
async function serve() {
	writeFileSync(1, `${JSON.stringify({ ready: true })}\n`);
	const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
	for await (const line of lines) {
		const text = line.trim();
		if (!text) continue;
		await runOnce(JSON.parse(text));
		if (process.memoryUsage().heapUsed > HEAP_LIMIT) break;
	}
	return 0;
}

async function main() {
	if (process.argv.includes('--prelude')) {
		writeFileSync(1, PRELUDE);
		return 0;
	}
	if (process.argv.includes('--serve')) return serve();

	return runOnce(JSON.parse(readFileSync(0, 'utf8')));
}

process.exitCode = await main();
// A drill may leave a timer or a socket open: the report is written, the process
// must not wait for the event loop to drain.
process.exit(process.exitCode ?? 0);
