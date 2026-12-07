#!/usr/bin/env node
/**
 * Runs a drill's examples against a candidate solution, with React in reach.
 *
 * The same file is used twice: the sandbox copies it into the guest at
 * /tmp/app/harness.mjs and runs it there, and `verify:react` does the same on
 * the host from the very tarball the guest installs. One implementation, so a
 * drill behaves the same in both places.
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
 * A drill is a whole ES module: `import`, top-level `await` and the real React
 * packages. The harness never interprets it — it writes one module (DOM setup,
 * grading helpers, the in-scope React surface, the solution, then one probe per
 * example), imports it, and reads back the report the module wrote. The report
 * goes to a file, so the solution's stdout cannot interleave with the protocol
 * line, and it is flushed after every printed line and every probe, so a
 * solution that throws still reports what it produced.
 *
 * `--serve` is how the sandbox runs it: one request per line on stdin, one
 * answer per line on stdout, so node, jsdom and the React packages are paid
 * once per page instead of once per drill. Every run still gets its own
 * document and its own program module, and the window is closed when the run
 * ends. Without it, the same file grades one drill and exits — the mode
 * `pnpm run verify:react` uses on the host.
 *
 * The DOM is jsdom, not a mock: React DOM is the browser renderer, and a drill
 * about effects, events or reconciliation needs a document to render into.
 * `mount()` wraps `createRoot` and React's own `act`, so served examples flush
 * effects exactly as a browser would after paint.
 *
 * "manual" means the expected value is a note rather than a value ("the warning
 * names the key"), so the actual result is shown and left to the reader.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * What the page shows under "available without an import": React, its hooks and
 * the view the harness mounts into, all already in scope.
 */
const PRELUDE = `// React 19 and its DOM renderer are in scope, already imported:
// h = createElement, Fragment, StrictMode, Suspense, lazy, memo, forwardRef,
// createContext, Component, Children, cloneElement, isValidElement,
// startTransition, and every hook: useState, useReducer, useEffect,
// useLayoutEffect, useRef, useMemo, useCallback, useContext, useImperativeHandle,
// useId, useTransition, useDeferredValue, useSyncExternalStore.
//
// The page is a real DOM (jsdom), and the drill answers with a component:
// mount(h(App)) renders it, flushes effects with React's own act(), and returns
// a view: container, text(), html(), find(css), findAll(css),
// click(css), type(css, value), submit(css), key(css, key),
// rerender(element), flush(ms), unmount(). Every method that touches the page is
// async and already wrapped in act(); await it.`;

/**
 * The helpers every generated program starts with: the printed form of a value,
 * the grading rules, the console the solution writes to, the jsdom document, and
 * the `mount` view. The program owns the grading; the harness only reads its
 * report.
 */
const HELPERS = String.raw`
import { JSDOM } from 'jsdom';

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

/** The console the solution writes to: util.format is what console.log uses. */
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
 * process.exit() still answers. Registered per run and removed when the run
 * ends: a served session runs the program once per drill, and a listener left
 * behind would flush a run that is over.
 */
const __flushOnExit = () => __flush();
process.on('exit', __flushOnExit);

/** A document, installed as the globals React DOM reads at render time. */
const __dom = new JSDOM('<!doctype html><html><body></body></html>', {
	url: 'https://grasp.local/',
	pretendToBeVisual: true
});
for (const key of [
	'window', 'document', 'navigator', 'HTMLElement', 'HTMLInputElement',
	'HTMLTextAreaElement', 'HTMLFormElement', 'Element', 'Node', 'Event',
	'MouseEvent', 'KeyboardEvent', 'InputEvent', 'SubmitEvent', 'CustomEvent',
	'DocumentFragment', 'SVGElement', 'MutationObserver', 'getComputedStyle',
	'requestAnimationFrame', 'cancelAnimationFrame', 'localStorage',
	'sessionStorage', 'MessageChannel'
]) {
	Object.defineProperty(globalThis, key, { configurable: true, get: () => __dom.window[key] });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const __react = await import('react');
const { createRoot } = await import('react-dom/client');
const { createPortal } = await import('react-dom');
const {
	act,
	createElement: h,
	Fragment,
	StrictMode,
	Suspense,
	lazy,
	memo,
	forwardRef,
	createContext,
	Component,
	Children,
	cloneElement,
	isValidElement,
	startTransition,
	useState,
	useReducer,
	useEffect,
	useLayoutEffect,
	useRef,
	useMemo,
	useCallback,
	useContext,
	useImperativeHandle,
	useId,
	useTransition,
	useDeferredValue,
	useSyncExternalStore
} = __react;

/** A selector or the element itself: a drill may hold a node from find(). */
function __node(container, target) {
	if (typeof target !== 'string') return target;
	const node = container.querySelector(target);
	if (!node) throw new Error('nothing matches ' + target);
	return node;
}

/** Assign through the native setter: React tracks the value it last wrote. */
function __setValue(node, value) {
	const proto =
		node instanceof __dom.window.HTMLTextAreaElement
			? __dom.window.HTMLTextAreaElement.prototype
			: __dom.window.HTMLInputElement.prototype;
	Object.getOwnPropertyDescriptor(proto, 'value').set.call(node, value);
}

/**
 * Let effects, microtasks and (optionally) a real timer run, inside act(): an
 * update a timer fires must be wrapped too, or React reports it as untracked.
 */
async function flush(ms = 0) {
	await act(async () => {
		if (ms > 0) await new Promise((resolve) => setTimeout(resolve, ms));
	});
}

/** Every error React reported, caught by a boundary or not, newest last. */
const errors = [];

/** The trees mounted by the current probe, unmounted before the next one. */
const __roots = [];

/**
 * Each probe starts from an empty page: a previous probe's DOM would leave
 * duplicate ids, a stale focus and listeners behind, and the next example would
 * be graded against two trees at once.
 */
async function __reset() {
	for (const { root, container } of __roots.splice(0)) {
		try {
			await act(async () => {
				root.unmount();
			});
		} catch {}
		container.remove();
	}
}

/**
 * Render one element into a fresh container and hand back a view of the page.
 * Everything that could re-render is async and wrapped in act(), so a drill reads
 * the DOM after React has finished with it.
 */
async function mount(element) {
	const container = document.createElement('div');
	document.body.append(container);
	const root = createRoot(container, {
		onUncaughtError: (error) => errors.push(error),
		onCaughtError: (error) => errors.push(error)
	});
	__roots.push({ root, container });
	await act(async () => {
		root.render(element);
	});
	return {
		container,
		text: () => container.textContent,
		html: () => container.innerHTML,
		find: (selector) => container.querySelector(selector),
		findAll: (selector) => [...container.querySelectorAll(selector)],
		flush: (ms = 0) => flush(ms),
		rerender: async (next) => {
			await act(async () => {
				root.render(next);
			});
			return container;
		},
		click: async (selector) => {
			await act(async () => {
				__node(container, selector).dispatchEvent(
					new __dom.window.MouseEvent('click', { bubbles: true, cancelable: true })
				);
			});
			return container;
		},
		type: async (selector, value) => {
			const node = __node(container, selector);
			await act(async () => {
				__setValue(node, value);
				node.dispatchEvent(new __dom.window.Event('input', { bubbles: true }));
			});
			return container;
		},
		submit: async (selector) => {
			await act(async () => {
				__node(container, selector).dispatchEvent(
					new __dom.window.Event('submit', { bubbles: true, cancelable: true })
				);
			});
			return container;
		},
		key: async (selector, key) => {
			await act(async () => {
				__node(container, selector).dispatchEvent(
					new __dom.window.KeyboardEvent('keydown', { key, bubbles: true })
				);
			});
			return container;
		},
		unmount: async () => {
			await act(async () => {
				root.unmount();
			});
			container.remove();
		}
	};
}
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
 * A generated program: helpers, the solution, then the code that follows it.
 *
 * The solution stays at the top level of the module — it exports a component, and
 * an `export` inside a block would not parse — so it cannot be wrapped in a
 * `try`: every probe and every printed line flushes the report instead.
 */
function program(solution, tail, resultPath) {
	return [
		`import { writeFileSync as __writeReport } from 'node:fs';`,
		`import { format as __format } from 'node:util';`,
		`const __RESULT_PATH = ${JSON.stringify(resultPath)};`,
		HELPERS,
		solution,
		tail,
		// The module stays in the ESM cache for the whole session: closing the
		// window here releases the document tree a served run would otherwise
		// keep alive, and the exit hook of a run that is over goes with it. The
		// globals stay bound to the window, so a scheduler task that is still
		// pending when the run ends finds a closed window, not a null one.
		`try { __dom.window.close(); process.removeListener('exit', __flushOnExit); } catch {}`,
		''
	].join('\n');
}

/** One probe per example: the expression is awaited, a statement runs as a body. */
function probes(examples) {
	return examples
		.map(([expression, expected]) => {
			const want = JSON.stringify(expected);
			const body = isExpression(expression)
				? `__RESULTS.push(__grade(await (${expression}), ${want}));`
				: `__RESULTS.push(__grade(await (async () => { ${expression} })(), ${want}));`;
			return `try {\nawait __reset();\n${body}\n} catch (error) {\n__RESULTS.push(__thrown(error, ${want}));\n}\n__flush();`;
		})
		.join('\n');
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
 * The solution may stop the process itself. Importing the program then never
 * resolves: the report is read from disk, where every probe already flushed it,
 * and the run is reported as what it was.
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

async function main() {
	if (process.argv.includes('--prelude')) {
		writeFileSync(1, PRELUDE);
		return 0;
	}
	if (process.argv.includes('--serve')) return serve();
	if (process.argv.includes('--free')) return runFree();

	return runOnce(JSON.parse(readFileSync(0, 'utf8')));
}

/**
 * The editor's whole script: `mount`, `h` and the hooks are already in scope, so
 * it prints what the page ended up showing. Never served: it is not a drill.
 */
async function runFree() {
	const home = process.env.REACT_HOME ?? '/tmp/app';
	workdir = mkdtempSync(join(home, 'run-'));
	resultPath = join(workdir, 'result.json');
	const programPath = join(workdir, 'program.mjs');
	writeFileSync(programPath, program(readFileSync(0, 'utf8'), '__flush(true);', resultPath));

	let failed = false;
	try {
		await import(pathToFileURL(programPath).href);
	} catch (error) {
		writeFileSync(2, error?.stack ?? String(error));
		failed = true;
	}

	writeFileSync(1, readReport(resultPath).output ?? '');
	rmSync(workdir, { recursive: true, force: true });
	workdir = null;
	return failed ? 1 : 0;
}

/**
 * One drill, in this process: a fresh document, a fresh program module.
 * `--serve` calls it per line, so node and the React packages are paid once.
 */
async function runOnce(payload) {
	// Inside the tree that holds node_modules, or `import 'react'` finds nothing.
	const home = process.env.REACT_HOME ?? '/tmp/app';
	workdir = mkdtempSync(join(home, 'run-'));
	resultPath = join(workdir, 'result.json');
	const programPath = join(workdir, 'program.mjs');
	writeFileSync(
		programPath,
		program(payload.solution, probes(payload.examples) + '\n__flush(true);', resultPath)
	);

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
 * it on the next request, and a probe that leaked its document costs one
 * re-warm instead of a page that slows down run after run.
 */
const HEAP_LIMIT = 384 * 1024 * 1024;

/**
 * Load what every run imports, once, before the handshake.
 *
 * jsdom and React are the framework a drill renders into, and a cold import of
 * them costs a third of a second natively — seconds in the guest. The first
 * drill of a session used to pay it while the reader waited; every later run
 * gets them from the ESM cache, so warming here makes the first run as short as
 * the others. It happens inside the boot, where the progress window already
 * says the sandbox is installing.
 */
async function warm() {
	for (const name of ['jsdom', 'react', 'react-dom', 'react-dom/client']) await import(name);
}

/** One request per line, one answer per line: see `runtime/session.ts`. */
async function serve() {
	await warm();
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

process.exitCode = await main();
// A drill may leave a timer open: the report is written, the process must not
// wait for the event loop to drain.
process.exit(process.exitCode ?? 0);
