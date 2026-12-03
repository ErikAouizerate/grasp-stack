<script lang="ts">
	import { page } from '$app/state';
	import { getLocale, m, runtimeFailureLabel } from '#lib/i18n/index.ts';
	import { isRetryable, retryRuntime, runtimeStore } from '#lib/runtime/state.svelte.ts';
	import type { RuntimeStage, TrackRuntime } from '#lib/runtime/types.ts';
	import Button from './Button.svelte';

	let { runtime }: { runtime: TrackRuntime } = $props();

	const lang = getLocale(page.params.lang);

	/** The stage, in the reader's language. `install` names the interpreter. */
	function stageLabel(stage: RuntimeStage): string {
		switch (stage) {
			case 'support':
				return m['runtime.stage.support']({}, { locale: lang });
			case 'download':
				return m['runtime.stage.download']({}, { locale: lang });
			case 'boot':
				return m['runtime.stage.boot']({}, { locale: lang });
			case 'install':
				return m['runtime.stage.install']({ label: runtime.label }, { locale: lang });
		}
	}

	// `runtimeStore` is a `$state` class: read its fields through the object, never
	// destructured, or the window would keep the values it saw at creation.
	const percent = $derived.by(() => {
		const { loaded, total } = runtimeStore.progress;
		return total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
	});
	const megabytes = $derived.by(() => {
		const { loaded, total } = runtimeStore.progress;
		return { done: (loaded / 1e6).toFixed(1), total: ((total || runtime.bytes) / 1e6).toFixed(0) };
	});
	const visible = $derived(runtimeStore.status === 'loading' || runtimeStore.status === 'failed');
	const failed = $derived(runtimeStore.status === 'failed' && runtimeStore.failure !== null);
</script>

{#if visible}
	<aside
		class="fixed inset-x-(--pad) bottom-(--pad) z-50 mx-auto max-w-104 overflow-hidden rounded-(--radius) border bg-bg-soft shadow-[0_18px_50px_-12px_rgb(0_0_0/0.45)] {failed
			? 'border-danger'
			: 'border-line'} sm:inset-x-auto sm:right-(--pad) sm:mx-0 sm:w-104"
		aria-live="polite"
		role="status"
	>
		<div class="flex items-start gap-3 px-4 pt-3.5 pb-3">
			<span
				class="mt-1 grid size-7 flex-none place-items-center rounded-lg {failed
					? 'bg-danger-soft text-danger'
					: 'bg-accent-soft text-accent'}"
				aria-hidden="true"
			>
				{#if failed}
					!
				{:else}
					<span class="size-2 animate-ping rounded-full bg-accent"></span>
				{/if}
			</span>

			<div class="min-w-0 flex-1">
				<p class="m-0 text-[0.9rem] font-semibold text-fg">
					{#if failed && runtimeStore.failure}
						{runtimeFailureLabel(lang, runtimeStore.failure.code)}
					{:else}
						{m['runtime.preparing']({ label: runtime.label }, { locale: lang })}
					{/if}
				</p>

				{#if failed && runtimeStore.failure}
					<p
						class="mt-1 mb-0 max-h-24 overflow-auto font-mono text-[0.72rem] wrap-break-word text-fg-muted"
					>
						{runtimeStore.failure.detail}
					</p>
				{:else}
					<p class="mt-0.5 mb-0 truncate text-[0.78rem] text-fg-muted">
						{stageLabel(runtimeStore.progress.stage)}
						{#if runtimeStore.progress.file}
							· <span class="font-mono">{runtimeStore.progress.file}</span>
						{/if}
					</p>
				{/if}
			</div>

			<button
				type="button"
				class="-mt-1 -mr-1.5 grid size-8 flex-none cursor-pointer place-items-center rounded-lg text-lg leading-none text-fg-muted hover:bg-bg-sunk hover:text-fg"
				onclick={() => (runtimeStore.hidden = true)}
				aria-label={m['runtime.close']({}, { locale: lang })}
			>
				×
			</button>
		</div>

		{#if failed && runtimeStore.failure}
			<div class="flex items-center gap-2 border-t border-line px-4 py-2.5">
				{#if isRetryable(runtimeStore.failure.code)}
					<Button size="sm" variant="primary" onclick={() => void retryRuntime(runtime)}>
						{m['runtime.retry']({}, { locale: lang })}
					</Button>
				{/if}
				<span class="text-[0.75rem] text-fg-muted">
					{m['runtime.failureHint']({}, { locale: lang })}
				</span>
			</div>
		{:else}
			<div class="px-4 pb-3.5">
				<div
					class="h-1.5 overflow-hidden rounded-full bg-bg-sunk"
					role="progressbar"
					aria-valuemin={0}
					aria-valuemax={100}
					aria-valuenow={percent}
					aria-label={m['runtime.stage.download']({}, { locale: lang })}
				>
					<span
						class="block h-full rounded-full bg-accent transition-[width] duration-300"
						style="width: {percent}%"
					></span>
				</div>
				<p class="mt-1.5 mb-0 font-mono text-[0.72rem] text-fg-muted tabular-nums">
					{m['runtime.bytes']({ done: megabytes.done, total: megabytes.total }, { locale: lang })}
					· {percent}%
				</p>
			</div>
		{/if}
	</aside>
{/if}
