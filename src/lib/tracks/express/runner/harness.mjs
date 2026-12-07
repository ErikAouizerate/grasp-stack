#!/usr/bin/env node
/**
 * Runs a drill's examples against a candidate solution, with Express in reach.
 *
 * The same file is used twice: the sandbox copies it into the guest at
 * /tmp/app/harness.mjs and runs it there, and `verify:express` does the same on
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
 * A drill is a whole ES module (imports, top-level await, real timers) and the
 * harness never interprets it: it writes one module — grading helpers, Express
 * and its in-process `request` helper, the solution, then one probe per example
 * — imports it, and reads back the report the module wrote. The report goes to
 * a file, so the solution's stdout cannot interleave with the protocol line, and
 * it is flushed after every printed line and every probe, so a solution that
 * throws or stops the process still reports what it produced.
 *
 * The module lives inside the directory that holds `node_modules` (the guest
 * unpacks the tarball at /tmp/app, the host unpacks it under a temp dir and
 * points EXPRESS_HOME at it): `import express from 'express'` then resolves the
 * way it does in a real project.
 *
 * "manual" means the expected value is a note rather than a value ("the header
 * is sent"), so the actual result is shown and left to the reader.
 *
 * `--serve` is how the sandbox runs it: one request per line on stdin, one
 * answer per line on stdout, so node and Express are paid once per page instead
 * of once per drill. Express is the part that stays warm: every program imports
 * it from the tree the guest unpacked, and the module cache hands back the same
 * instance. Each run still generates and imports its own program module, and that
 * module drops its report when it ends, because the ESM cache holds it for the
 * life of the session. Without `--serve`, the same file grades one drill and
 * exits — the mode `pnpm run verify:express` uses.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';

/**
 * What the page shows under "available without an import": Express and the
 * request helper are the whole surface, and the drill says nothing about either.
 */
const PRELUDE = `// Express 5 is in scope, already imported: \`express\` and \`express.json()\`.
// \`request(routes, { method, url, headers, body })\` builds an app, lets
// \`routes(app)\` register itself, sends ONE in-process request (no socket, no
// port, no network) and returns \`{ status, headers, text }\`. A request nobody
// answers is Express' own 404; an error nobody handles is a 500.`;

/**
 * The helpers every generated program starts with: the printed form of a value,
 * the grading rules, the console the solution writes to, and the in-process
 * request. The program owns the grading; the harness only reads its report.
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
 * process.exit() still answers. Registered here, then removed by the program's
 * last line: a served session runs the program once per drill, and a listener
 * left behind would flush a run that is over.
 */
const __flushOnExit = () => __flush();
process.on('exit', __flushOnExit);

/** The write end of a response: Node's ServerResponse needs a socket to talk to. */
function __sink(chunks) {
	const socket = new __Duplex({
		write(chunk, encoding, callback) {
			chunks.push(Buffer.from(chunk));
			callback();
		},
		read() {}
	});
	socket.remoteAddress = '127.0.0.1';
	socket.remotePort = 0;
	socket.localPort = 0;
	socket.setTimeout = () => socket;
	socket.setNoDelay = () => {};
	socket.setKeepAlive = () => {};
	socket.destroySoon = () => {};
	return socket;
}

/** The escaping finalhandler does before it writes the message into the page. */
function __escape(text) {
	return String(text)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

/**
 * Express' finalhandler, for the two cases nobody answered: 404 and unhandled
 * error. Content-Length and the two security headers are part of it — without
 * the length Node frames the body with chunked encoding and every drill would
 * read the framing instead of the page.
 */
function __send(res, status, message) {
	const body =
		'<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Error</title>\n' +
		'</head>\n<body>\n<pre>' + __escape(message) + '</pre>\n</body>\n</html>\n';
	res.statusCode = status;
	res.setHeader('Content-Security-Policy', "default-src 'none'");
	res.setHeader('Content-Type', 'text/html; charset=utf-8');
	res.setHeader('X-Content-Type-Options', 'nosniff');
	res.setHeader('Content-Length', String(Buffer.byteLength(body)));
	res.end(body);
}

function __finish(res, method, url) {
	if (res.headersSent || res.writableEnded) return;
	__send(res, 404, 'Cannot ' + method + ' ' + url);
}

/**
 * One request against an app built by routes, without a socket or a port:
 * Express' own app.handle gets an IncomingMessage over a Duplex and a
 * ServerResponse writing into an array.
 */
async function request(routes, spec = {}) {
	const app = express();
	if (routes) await routes(app);

	const method = (spec.method ?? 'GET').toUpperCase();
	const url = spec.url ?? '/';
	const body = spec.body ?? null;
	const raw = body == null ? '' : typeof body === 'string' ? body : JSON.stringify(body);
	const headers = { host: 'localhost', ...(spec.headers ?? {}) };
	if (raw && !headers['content-length']) headers['content-length'] = String(Buffer.byteLength(raw));

	const open = new __Duplex({ read() {} });
	open.remoteAddress = '127.0.0.1';
	open.remotePort = 0;
	const req = new __IncomingMessage(open);
	req.method = method;
	req.url = url;
	req.headers = headers;
	if (raw) req.push(Buffer.from(raw));
	req.push(null);

	const chunks = [];
	const res = new __ServerResponse(req);
	res.assignSocket(__sink(chunks));
	const finished = new Promise((resolve) => {
		res.on('finish', resolve);
		res.on('close', resolve);
	});

	// Express answers through the callback only when nobody handled the request.
	app.handle(req, res, (error) => {
		if (!error) return __finish(res, method, url);
		// Nothing can be written any more: finalhandler destroys the socket, so a
		// handler that wrote and then threw fails instead of hanging the run.
		if (res.headersSent) return res.destroy();
		const stack = String(error.stack ?? error);
		__send(res, error.status ?? 500, stack.split('\n').join('\n'));
	});
	await finished;

	const all = Buffer.concat(chunks).toString('utf8');
	const split = all.indexOf('\r\n\r\n');
	const text = split === -1 ? '' : all.slice(split + 4);
	const responseHeaders = res.getHeaders();
	// Parsed when the response says JSON, so a drill can return the object it
	// expects instead of escaping a string.
	let json = null;
	if (String(responseHeaders['content-type'] ?? '').includes('json')) {
		try {
			json = JSON.parse(text);
		} catch {}
	}
	return { status: res.statusCode, headers: responseHeaders, text, json };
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
 * A generated program: helpers, the solution, then one probe per example.
 *
 * The solution stays at the top level of the module — it exports a function, and
 * an `export` inside a block would not parse — so it cannot be wrapped in a
 * `try`: every probe and every printed line flushes the report instead.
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
		`import express from 'express';`,
		`import { IncomingMessage as __IncomingMessage, ServerResponse as __ServerResponse } from 'node:http';`,
		`import { Duplex as __Duplex } from 'node:stream';`,
		`import { writeFileSync as __writeReport } from 'node:fs';`,
		`import { format as __format } from 'node:util';`,
		`const __RESULT_PATH = ${JSON.stringify(resultPath)};`,
		HELPERS,
		solution,
		probes,
		`__flush(true);`,
		// The module stays in the ESM cache for the whole session: emptying the
		// report here releases the output a served run would otherwise keep alive,
		// and the exit hook of a run that is over goes with it. The Express import
		// stays, which is the point: it is the module cache that keeps it warm.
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

/**
 * One drill, in this process: a fresh workdir and a fresh program module, so
 * neither the report nor the globals of a run are seen by the next drill.
 */
async function runOnce(payload) {
	// Inside the tree that holds node_modules, or `import 'express'` finds nothing.
	const home = process.env.EXPRESS_HOME ?? '/tmp/app';
	workdir = mkdtempSync(join(home, 'run-'));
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

/**
 * Load what every run imports, once, before the handshake.
 *
 * A generated program starts with `import express from 'express'`, and a cold
 * import of the tree costs what the reader would feel on the first drill. Here
 * it is paid inside the boot, and every later run reads the module cache.
 */
async function warm() {
	await import('express');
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

async function main() {
	if (process.argv.includes('--prelude')) {
		writeFileSync(1, PRELUDE);
		return 0;
	}
	if (process.argv.includes('--serve')) return serve();

	return runOnce(JSON.parse(readFileSync(0, 'utf8')));
}

process.exitCode = await main();
// A drill may leave a timer open: the report is written, the process must not
// wait for the event loop to drain.
process.exit(process.exitCode ?? 0);
