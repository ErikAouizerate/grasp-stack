/**
 * A harness kept alive in the guest, one run at a time.
 *
 * A drill costs almost nothing; starting the framework that grades it costs
 * everything. Natively, one Django run is 18 ms of interpreter, 109 ms of
 * `django.setup()` and 81 ms of schema, for 1 ms of drill; the guest multiplies
 * all of that. So a track no longer spawns a process per run: it keeps one
 * harness process warm (`--serve`) and writes one JSON request per line.
 *
 * The protocol is the shared harness contract with one addition:
 *
 *     request : {"solution": "<source>", "examples": [[expr, expected], ...]}
 *     answer  : {"stage": "ok", ...}                 one JSON line
 *     open    : {"ready": true}                       once, after `--serve` starts
 *
 * A harness owns stdout: what the solution prints goes into `output`, never on
 * the protocol channel. The one-shot mode (stdin → one line) stays the contract
 * of `pnpm run verify:<slug>`, so the same file proves both modes agree.
 *
 * Two failures are expected and handled here, not by a track:
 *
 * - a drill that calls `exit()` / `process.exit()` kills the session; the report
 *   is flushed first, so the run still answers, and the next run respawns;
 * - a drill that loops past its deadline kills it too: a process that ran away
 *   is not reused.
 */
import type { Subprocess } from 'unkernel/web';
import { RuntimeFailure } from './types.ts';

/** What the session needs from the guest: `vm.spawn(file, args, { pty: false })`. */
export type SessionHost = {
	spawn(
		file: string,
		args: readonly string[],
		opts: { pty: false; cwd: string; user?: string }
	): Promise<Subprocess>;
};

export type SessionSpec = {
	/** The harness in the guest, run with `args` (its `--serve` flag included). */
	file: string;
	args?: readonly string[];
	cwd: string;
};

/** The most stderr kept for an error's `detail`. */
const STDERR_TAIL = 4096;

/** A line reader over the harness's stdout: one JSON answer per line. */
class Lines {
	private buffer = '';
	private queue: string[] = [];
	private waiters: Array<(line: string | null) => void> = [];
	private closed = false;

	push(chunk: string): void {
		this.buffer += chunk;
		let at = this.buffer.indexOf('\n');
		while (at >= 0) {
			const line = this.buffer.slice(0, at).trim();
			this.buffer = this.buffer.slice(at + 1);
			if (line) this.deliver(line);
			at = this.buffer.indexOf('\n');
		}
	}

	close(): void {
		if (this.closed) return;
		this.closed = true;
		const rest = this.buffer.trim();
		this.buffer = '';
		if (rest) this.deliver(rest);
		for (const waiter of this.waiters.splice(0)) waiter(null);
	}

	/** The next answer, or null when the process ended without one. */
	next(): Promise<string | null> {
		const line = this.queue.shift();
		if (line !== undefined) return Promise.resolve(line);
		if (this.closed) return Promise.resolve(null);
		return new Promise((resolve) => this.waiters.push(resolve));
	}

	private deliver(line: string): void {
		const waiter = this.waiters.shift();
		if (waiter) waiter(line);
		else this.queue.push(line);
	}
}

/** The run outlived its deadline: the session is killed, not reused. */
class RunTimeout extends Error {
	constructor(readonly seconds: number) {
		super('run timeout');
	}
}

function deadline<T>(work: Promise<T>, ms: number): Promise<T> {
	return new Promise<T>((resolve, reject) => {
		const timer = setTimeout(() => reject(new RunTimeout(Math.round(ms / 1000))), ms);
		work.then(
			(value) => {
				clearTimeout(timer);
				resolve(value);
			},
			(error: unknown) => {
				clearTimeout(timer);
				reject(error);
			}
		);
	});
}

export class DrillSession {
	private sub: Subprocess | null = null;
	private writer: WritableStreamDefaultWriter<Uint8Array | string> | null = null;
	private lines = new Lines();
	private stderr = '';
	/** Set once the process ended: the next run respawns instead of writing. */
	private dead = false;
	private opening: Promise<void> | null = null;
	/** One respawn per run: a session that breaks twice is a real failure. */
	private retried = false;
	/** Runs are serialised on this chain: one request in flight, ever. */
	private queue: Promise<unknown> = Promise.resolve();

	constructor(
		private readonly host: SessionHost,
		private readonly spec: SessionSpec,
		private readonly timeoutMs: number
	) {}

	/** Spawn the harness and wait for its `{"ready": true}`, once per page. */
	open(): Promise<void> {
		if (this.sub && !this.dead) return Promise.resolve();
		this.opening ??= this.start().finally(() => {
			this.opening = null;
		});
		return this.opening;
	}

	/**
	 * One run: the request goes out as one line, the answer comes back as one.
	 *
	 * Runs are serialised: two callers (a drill page and the sandbox) would
	 * otherwise interleave their lines on the same pipe.
	 */
	run(payload: unknown): Promise<unknown> {
		const next = this.queue.then(
			() => this.attempt(payload),
			() => this.attempt(payload)
		);
		this.queue = next.catch(() => undefined);
		return next;
	}

	private async attempt(payload: unknown): Promise<unknown> {
		await this.open();
		let line: string | null;
		try {
			line = await deadline(this.exchange(JSON.stringify(payload)), this.timeoutMs);
		} catch (error) {
			// A run that ran away is not reusable: kill it, and say why.
			if (error instanceof RunTimeout) {
				this.kill();
				throw new RuntimeFailure('timeout', String(error.seconds), { cause: error });
			}
			// Anything else is a session that died between two runs (a drill that
			// exited, a heap that hit its ceiling): respawn once, then give up.
			const detail = this.stderr.trim();
			this.kill();
			if (!this.retried) {
				this.retried = true;
				try {
					return await this.attempt(payload);
				} finally {
					this.retried = false;
				}
			}
			throw new RuntimeFailure('protocol', detail || String(error), { cause: error });
		}
		if (line === null) {
			const detail = this.stderr.trim();
			this.kill();
			throw new RuntimeFailure('protocol', detail || 'the harness stopped without answering');
		}
		try {
			return JSON.parse(line);
		} catch (error) {
			this.kill();
			throw new RuntimeFailure('protocol', line, { cause: error });
		}
	}

	/** Stop the harness: the guest is about to go away, or the track changed. */
	kill(): void {
		this.dead = true;
		const sub = this.sub;
		this.sub = null;
		this.writer = null;
		this.lines.close();
		this.lines = new Lines();
		this.stderr = '';
		try {
			sub?.kill();
		} catch {
			// The session was already gone: nothing to signal.
		}
	}

	private async exchange(request: string): Promise<string | null> {
		const writer = this.writer;
		if (!writer) throw new RuntimeFailure('protocol', 'the harness has no stdin');
		await writer.write(`${request}\n`);
		return this.lines.next();
	}

	private async start(): Promise<void> {
		const sub = await this.host.spawn(this.spec.file, this.spec.args ?? [], {
			pty: false,
			cwd: this.spec.cwd,
			user: 'root'
		});
		this.sub = sub;
		this.writer = sub.stdin.getWriter();
		this.lines = new Lines();
		this.stderr = '';
		this.dead = false;

		// Both pipes are read for the whole life of the session: the guest holds
		// output for the one nobody reads, so stdout would stall behind stderr.
		void this.pump(sub.stdout, (text) => this.lines.push(text), () => this.lines.close());
		void this.pump(
			sub.stderr,
			(text) => {
				this.stderr = (this.stderr + text).slice(-STDERR_TAIL);
			},
			() => {
				if (!this.dead) this.dead = true;
			}
		);

		const hello = await deadline(this.lines.next(), this.timeoutMs);
		if (hello !== null) {
			try {
				if ((JSON.parse(hello) as { ready?: boolean }).ready) return;
			} catch {
				// A harness that answered something else is not served yet.
			}
		}
		const detail = this.stderr.trim();
		this.kill();
		throw new RuntimeFailure('protocol', detail || 'the harness did not start');
	}

	private async pump(
		stream: ReadableStream<Uint8Array>,
		onChunk: (text: string) => void,
		onEnd: () => void
	): Promise<void> {
		const reader = stream.getReader();
		const decoder = new TextDecoder();
		try {
			for (;;) {
				const { value, done } = await reader.read();
				if (done) break;
				onChunk(decoder.decode(value, { stream: true }));
			}
		} catch {
			// A killed session resets its connections: the end is what matters.
		} finally {
			onEnd();
		}
	}
}
