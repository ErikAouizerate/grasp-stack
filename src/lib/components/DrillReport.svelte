<script lang="ts">
	import { page } from '$app/state';
	import { getLocale, m } from '#lib/i18n/index.ts';
	import type { DrillReport } from '#lib/runtime/types.ts';
	import type { Example } from '#lib/types.ts';

	/**
	 * What a real run of a drill produced: one line per example, or the error that
	 * stopped it. The sandbox and the drills page both execute code, so both show
	 * the same rows in the same order.
	 *
	 * `graded` is what separates the two buttons of the drills page: a graded run
	 * says pass or fail against the expected value, a plain run only shows what
	 * each example returned, because the reader asked to see their own code work
	 * rather than to be judged on it.
	 */
	let {
		report,
		examples,
		graded = true
	}: { report: DrillReport; examples: Example[]; graded?: boolean } = $props();

	const lang = getLocale(page.params.lang);
	const mono = 'min-w-0 font-mono text-[0.82rem] break-words';
	const tone: Record<string, string> = {
		pass: 'border-ok bg-ok-soft',
		fail: 'border-danger bg-danger-soft',
		manual: 'border-warn bg-warn-soft'
	};

	const passed = $derived(report.results?.filter((result) => result.status === 'pass').length ?? 0);
	const allPassed = $derived(report.results?.every((result) => result.status !== 'fail') ?? false);
</script>

<div class="space-y-[0.9rem]">
	{#if report.stage === 'exec_error'}
		<p class="m-0"><strong>{m['runtime.compileTitle']({}, { locale: lang })}</strong></p>
		<pre class="m-0 bg-danger-soft text-fg"><code>{report.error}</code></pre>
	{:else}
		<ul class="m-0 grid list-none gap-1.5 p-0">
			{#each report.results ?? [] as result, index (index)}
				<li
					class="flex flex-wrap items-baseline gap-2.5 rounded-lg border-l-[3px] px-2.5 py-2 {graded
						? (tone[result.status] ?? 'border-line bg-bg-sunk')
						: 'border-line bg-bg-sunk'}"
				>
					{#if graded}
						<span class="text-[0.72rem] font-bold tracking-[0.04em] uppercase">
							{result.status}
						</span>
					{/if}
					<span class="{mono} min-w-48 flex-1">
						{examples[index]?.[0] || m['drills.baseState']({}, { locale: lang })}
					</span>
					{#if !graded}
						<span class={mono}>{result.got}</span>
					{:else if result.status === 'pass'}
						<span class="{mono} text-fg-muted">{result.got}</span>
					{:else}
						<span class={mono}>
							{m['runtime.expected'](
								{ expected: result.expected, got: result.got },
								{ locale: lang }
							)}
						</span>
					{/if}
				</li>
			{/each}
		</ul>
		{#if graded}
			<p class="m-0 text-[0.85rem] text-fg-muted">
				{(allPassed ? m['runtime.allPassed'] : m['runtime.someFailed'])(
					{ passed, total: report.results?.length ?? 0 },
					{ locale: lang }
				)}
				· {report.ms} ms
			</p>
		{/if}
	{/if}
	{#if report.output}
		<div>
			<p class="mt-0 mb-1.5 text-[0.85rem] text-fg-muted">
				{m['runtime.codeOutput']({}, { locale: lang })}
			</p>
			<pre class="m-0"><code>{report.output}</code></pre>
		</div>
	{/if}
</div>
