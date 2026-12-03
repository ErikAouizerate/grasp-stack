#!/usr/bin/env node
/**
 * Runs a drill's examples against a candidate solution, in TypeScript.
 *
 * The same file is used twice: the browser sandbox copies it into the guest at
 * /tmp/drills/harness.mjs and runs it there, and `pnpm run verify:typescript`
 * runs it on the host. One implementation, so a drill behaves the same in both
 * places.
 *
 * Protocol, one JSON object on stdin, one JSON line on stdout — the contract
 * every track with a JSON harness shares:
 *
 *     in : {"solution": "<source>", "examples": [[expr, expected], ...]}
 *     out: {"stage": "ok", "output": "<what the solution printed>",
 *           "results": [{"status": "pass" | "fail" | "manual",
 *                        "got": "...", "expected": "..."}]}
 *          {"stage": "exec_error", "error": "<stack>", "output": "..."}
 *
 * What makes this harness the TypeScript one: the compiler is not in the room.
 * `stripTypeScriptTypes` erases the annotations exactly like a modern bundler
 * does, then V8 runs the JavaScript that is left. The solution and every
 * example are erased, so what an example can observe is the runtime, never a
 * type: an annotation, a cast or an interface leaves nothing behind.
 *
 * "manual" means the expected value is a note rather than a JavaScript value
 * ("throws on a missing key"), so the actual result is shown and left to the
 * reader.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { stripTypeScriptTypes } from 'node:module';

/** What the page shows under "what the harness gives you". */
const PRELUDE = `// TypeScript: node 24 erases the types before V8 sees the code (mode transform,
// so enums and namespaces are compiled too). Annotations, casts, interfaces and
// generics leave nothing at runtime. The harness runs the erased solution in its
// own context and evaluates every example there, with \`console\` captured.`;

/** Expected values that are not JSON, but are still JavaScript values. */
const SPECIAL = new Set(['undefined', 'NaN', 'Infinity', '-Infinity', '-0']);
const EXCEPTION = /(?:^|\w)Error$/;

/** Types are erased here, once, for the solution and for every example. */
function erase(source) {
	return stripTypeScriptTypes(source, { mode: 'transform', sourceMap: false });
}

/**
 * The printed form of a value: JSON for structures, and the exact spelling for
 * the cases JSON cannot carry (`undefined`, `NaN`, `-0`, a thrown error).
 */
function show(value) {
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
	if (type === 'bigint') return `${value}n`;
	if (type === 'boolean') return String(value);
	if (type === 'symbol') return String(value);
	if (type === 'function') return `[Function: ${value.name || 'anonymous'}]`;
	try {
		const json = JSON.stringify(value);
		return json === undefined ? String(value) : json;
	} catch {
		// A cycle, or a value JSON refuses: the String form is still a signal.
		return String(value);
	}
}

/** True when the expected value is written as a JavaScript value. */
function isLiteral(text) {
	if (SPECIAL.has(text)) return true;
	try {
		JSON.parse(text);
		return true;
	} catch {
		return false;
	}
}

/** Numbers compare with a tolerance, everything else exactly. */
function sameNumber(got, expected) {
	if (!/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(expected)) return false;
	const left = Number(got);
	const right = Number(expected);
	if (!Number.isFinite(left) || !Number.isFinite(right)) return false;
	return Math.abs(left - right) <= 1e-9 * Math.max(1, Math.abs(right));
}

function grade(value, expected) {
	const got = show(value);
	if (got === expected) return 'pass';
	if (sameNumber(got, expected)) return 'pass';
	return isLiteral(expected) ? 'fail' : 'manual';
}

function runExample(expression, expected, context) {
	let code;
	try {
		code = erase(expression);
	} catch (error) {
		// The example itself is not erasable: that is a failure, not a note.
		return { status: 'fail', got: error?.message ?? String(error), expected };
	}
	try {
		const value = vm.runInContext(code, context);
		// An expected exception name and no exception: the example failed.
		if (EXCEPTION.test(expected)) return { status: 'fail', got: show(value), expected };
		return { status: grade(value, expected), got: show(value), expected };
	} catch (error) {
		const name = error?.name ?? 'Error';
		const got = error?.message ? `${name}: ${error.message}` : name;
		const status =
			EXCEPTION.test(expected) && (expected === name || expected === 'Error') ? 'pass' : 'fail';
		return { status, got, expected };
	}
}

function emit(result) {
	writeFileSync(1, `${JSON.stringify(result)}\n`);
	return 0;
}

function main() {
	if (process.argv.includes('--prelude')) {
		writeFileSync(1, PRELUDE);
		return 0;
	}

	const payload = JSON.parse(readFileSync(0, 'utf8'));

	const lines = [];
	/** The solution's stdout, captured instead of polluting the protocol line. */
	const capture = (...args) => {
		lines.push(args.map((arg) => (typeof arg === 'string' ? arg : show(arg))).join(' '));
	};
	const context = vm.createContext({
		console: { log: capture, info: capture, warn: capture, error: capture, debug: capture }
	});
	const output = () => (lines.length ? `${lines.join('\n')}\n` : '');

	let source;
	try {
		source = erase(payload.solution);
	} catch (error) {
		return emit({ stage: 'exec_error', error: error?.message ?? String(error), output: '' });
	}

	try {
		vm.runInContext(source, context, { filename: 'solution.ts' });
	} catch (error) {
		return emit({
			stage: 'exec_error',
			error: error?.stack ?? String(error),
			output: output()
		});
	}

	const results = payload.examples.map(([expression, expected]) =>
		runExample(expression, expected, context)
	);
	return emit({ stage: 'ok', output: output(), results });
}

process.exit(main());
