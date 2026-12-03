/**
 * The one interpreter the page has booted, and how the UI observes it.
 *
 * Shared state, not per-component state: the window that shows progress, the
 * sandbox page and the track layout all read the same object, so entering a
 * track starts the download once and the sandbox never boots a second time.
 */
import {
	asFailure,
	type RuntimeFailureCode,
	type RuntimeModule,
	type RuntimeProgress,
	type TrackRuntime
} from './types.ts';

export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'failed';

class RuntimeStore {
	status = $state<RuntimeStatus>('idle');
	progress = $state<RuntimeProgress>({ stage: 'support', loaded: 0, total: 0 });
	failure = $state<{ code: RuntimeFailureCode; detail: string } | null>(null);
	version = $state('');
	prelude = $state('');
	/** The track whose interpreter this is. */
	trackId = $state('');
	/** Closed by the user: loading continues, the window just goes away. */
	hidden = $state(false);
}

export const runtimeStore = new RuntimeStore();

let active: { id: string; module: RuntimeModule } | null = null;
let pending: { id: string; promise: Promise<void> } | null = null;

/** The booted interpreter, or null until it is ready. */
export function runtimeModule(): RuntimeModule | null {
	return runtimeStore.status === 'ready' ? active?.module ?? null : null;
}

/**
 * Boot the track's interpreter once. Never rejects: a failure lands in
 * `runtimeStore.failure`, because the caller is usually a layout that should
 * not throw on a slow or unsupported browser.
 */
export function ensureRuntime(track: TrackRuntime): Promise<void> {
	if (active?.id === track.id) return Promise.resolve();
	if (pending?.id === track.id) return pending.promise;
	if (pending) return pending.promise;

	const promise = boot(track);
	pending = { id: track.id, promise };
	void promise.finally(() => {
		if (pending?.promise === promise) pending = null;
	});
	return promise;
}

async function boot(track: TrackRuntime): Promise<void> {
	// Only one interpreter lives in the page at a time: stop the previous one
	// before loading another track's.
	if (active && active.id !== track.id) {
		active.module.stop?.();
		active = null;
	}

	runtimeStore.trackId = track.id;
	runtimeStore.status = 'loading';
	runtimeStore.failure = null;
	runtimeStore.hidden = false;
	runtimeStore.version = '';
	runtimeStore.progress = { stage: 'support', loaded: 0, total: track.bytes };

	let unsubscribe: (() => void) | null = null;
	try {
		const module = await track.load();
		unsubscribe = module.onProgress((progress) => {
			runtimeStore.progress = progress;
		});
		const ready = await module.boot();
		active = { id: track.id, module };
		runtimeStore.version = ready.version;
		runtimeStore.prelude = ready.prelude;
		runtimeStore.status = 'ready';
	} catch (error) {
		// Stop listening: a retry goes through `retryRuntime`, which resubscribes.
		unsubscribe?.();
		const failure = asFailure(error);
		runtimeStore.failure = { code: failure.code, detail: failure.detail };
		runtimeStore.status = 'failed';
	}
}

/** Retry after a failure, from the window's button. */
export function retryRuntime(track: TrackRuntime): Promise<void> {
	active = null;
	pending = null;
	return ensureRuntime(track);
}

/** True when the failure is worth a retry (a bad browser never will be). */
export const isRetryable = (code: RuntimeFailureCode): boolean => code !== 'unsupported';
