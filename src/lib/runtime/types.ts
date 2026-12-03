/**
 * The interpreter contract: what a track has to provide for the sandbox, and
 * what the progress window consumes.
 *
 * Nothing here knows about Python: a track exposes a `TrackRuntime` (an id, a
 * label, a weight and a lazy loader) and the loader returns a `RuntimeModule`.
 * A second interpreter (SQL, whatever) implements the same module and gets the
 * same window, the same caching and the same stage reporting for free.
 */
import type { Example } from '../types.ts';

/** Where the boot has got to. `support` is the browser capability probe. */
export type RuntimeStage = 'support' | 'download' | 'boot' | 'install';

/** What the progress window renders: a stage, a byte count and a file name. */
export type RuntimeProgress = {
	stage: RuntimeStage;
	/** Bytes transferred so far. Monotonic: it never goes backwards. */
	loaded: number;
	/** Bytes the first visit has to transfer in total, 0 while unknown. */
	total: number;
	/** File being transferred, for the detail line. */
	file?: string;
};

/**
 * Why a boot failed, as a code the UI translates. The loader never carries a
 * human sentence: it would be in one language only.
 */
export type RuntimeFailureCode =
	| 'unsupported'
	| 'network'
	| 'timeout'
	| 'install'
	| 'protocol'
	| 'unknown';

export class RuntimeFailure extends Error {
	readonly code: RuntimeFailureCode;
	/** Raw detail (a URL, a status code, a traceback): shown verbatim. */
	readonly detail: string;

	constructor(code: RuntimeFailureCode, detail = '', options?: { cause?: unknown }) {
		super(code, options);
		this.name = 'RuntimeFailure';
		this.code = code;
		this.detail = detail;
	}
}

/** Turn anything thrown into the failure the UI knows how to translate. */
export function asFailure(error: unknown): RuntimeFailure {
	if (error instanceof RuntimeFailure) return error;
	const detail = error instanceof Error ? error.message : String(error);
	return new RuntimeFailure('unknown', detail, { cause: error });
}

/** What a free-form run printed, plus the wall-clock time it took. */
export type ExecOutput = {
	stdout: string;
	stderr: string;
	exitCode: number | null;
	ms: number;
};

/** One drill example's verdict, as the harness reports it. */
export type DrillVerdict = {
	status: 'pass' | 'fail' | 'manual';
	got: string;
	expected: string;
};

/** The report a drill run produces. */
export type DrillReport = {
	ms: number;
	exitCode: number | null;
	stderr: string;
	stage: 'ok' | 'exec_error';
	output: string;
	results?: DrillVerdict[];
	error?: string;
};

/**
 * What `TrackRuntime.load()` resolves to: one interpreter, booted on demand.
 *
 * `boot()` is idempotent and shared by every caller; `onProgress` replays the
 * current state at once, so a component mounted after the boot started still
 * shows the right stage.
 */
export type RuntimeModule = {
	onProgress(listener: (progress: RuntimeProgress) => void): () => void;
	boot(): Promise<{ version: string; prelude: string }>;
	runFree(source: string): Promise<ExecOutput>;
	runDrill(source: string, examples: Example[]): Promise<DrillReport>;
	/** Free the guest when the page switches to another track's interpreter. */
	stop?: () => void;
};

/**
 * A track's interpreter, as the track registry exposes it. `load` is a dynamic
 * import: the interpreter code and its assets stay out of the initial bundle.
 */
export type TrackRuntime = {
	id: string;
	/** Shown to the user, e.g. `Python 3`. */
	label: string;
	/** First-visit download in bytes, for the copy shown before the manifest lands. */
	bytes: number;
	load: () => Promise<RuntimeModule>;
};
