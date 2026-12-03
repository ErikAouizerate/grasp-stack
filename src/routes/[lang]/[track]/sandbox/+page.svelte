<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Badge from '#lib/components/Badge.svelte';
	import Inline from '#lib/components/Inline.svelte';
	import Button from '#lib/components/Button.svelte';
	import CodeEditor from '#lib/components/CodeEditor.svelte';
	import DrillReport from '#lib/components/DrillReport.svelte';
	import { getLocale, levelLabel, m, runtimeFailureLabel } from '#lib/i18n/index.ts';
	import { retryRuntime, runtimeModule, runtimeStore } from '#lib/runtime/state.svelte.ts';
	import {
		asFailure,
		type DrillReport as DrillRun,
		type ExecOutput,
		type RuntimeModule
	} from '#lib/runtime/types.ts';
	import { requireTrack } from '#lib/tracks/index.ts';

	const lang = getLocale(page.params.lang);
	const track = requireTrack(page.params.track ?? '', lang);
	const {
		themes,
		runnableDrills,
		drillSource,
		drillStarter,
		runtime,
		editorLanguage,
		sandboxStarter
	} = track;

	let drillId = $state('');
	let code = $state(sandboxStarter);
	let busy = $state(false);
	let error = $state<string | null>(null);
	let free = $state<ExecOutput | null>(null);
	let report = $state<DrillRun | null>(null);

	const groups = themes
		.map((theme) => ({
			title: theme.title,
			drills: runnableDrills.filter((item) => item.theme === theme.slug)
		}))
		.filter((group) => group.drills.length);
	const drill = $derived(runnableDrills.find((item) => item.id === drillId) ?? null);
	const ready = $derived(runtimeStore.status === 'ready');

	const card =
		'rounded-[var(--radius)] border border-line bg-bg-soft p-[clamp(0.9rem,2.5vw,1.4rem)]';
	const field =
		'w-full max-w-[26rem] rounded-[10px] border border-line bg-bg-sunk px-2.5 py-2.5 font-mono text-[0.9rem] text-fg focus:outline-2 focus:outline-accent focus:-outline-offset-1';

	function pick(event: Event & { currentTarget: HTMLSelectElement }) {
		drillId = event.currentTarget.value;
		const chosen = runnableDrills.find((item) => item.id === drillId);
		if (chosen) code = drillStarter(chosen);
		reset();
	}

	function reset() {
		free = null;
		report = null;
		error = null;
	}

	/**
	 * The layout already started the boot; this waits for it and turns any
	 * failure into the message the user reads (never an object).
	 */
	async function run(task: (module: RuntimeModule) => Promise<void>) {
		if (busy) return;
		reset();
		busy = true;
		try {
			const module = runtimeModule();
			if (!module) {
				// Not booted yet (or booted and failed): ask again, the window reports.
				await retryRuntime(runtime);
				return;
			}
			await task(module);
		} catch (problem) {
			const failure = asFailure(problem);
			error = failure.detail
				? `${runtimeFailureLabel(lang, failure.code)} — ${failure.detail}`
				: runtimeFailureLabel(lang, failure.code);
		} finally {
			busy = false;
		}
	}

	const execute = () =>
		run(async (module) => {
			free = await module.runFree(code);
		});

	const test = () =>
		run(async (module) => {
			if (drill) report = await module.runDrill(code, drill.examples);
		});

	function reveal() {
		if (drill) code = drillSource(drill);
	}
</script>

<svelte:head>
	<title>{m['sandbox.headTitle']({ label: track.label }, { locale: lang })}</title>
	<meta
		name="description"
		content={m['sandbox.lede']({ runtime: runtime.label }, { locale: lang })}
	/>
</svelte:head>

<h1>{m['sandbox.title']({}, { locale: lang })}</h1>
<p class="max-w-176 text-fg-muted">
	<Inline text={m['sandbox.lede']({ runtime: runtime.label }, { locale: lang })} />
</p>

<div class="{card} space-y-[0.9rem]">
	<div class="flex flex-wrap items-center gap-2.5">
		<label class="text-[0.85rem]" for="drill">{m['sandbox.drill']({}, { locale: lang })}</label>
		<select id="drill" class="{field} max-w-104" onchange={pick}>
			<option value="">{m['sandbox.free']({}, { locale: lang })}</option>
			{#each groups as group (group.title)}
				<optgroup label={group.title}>
					{#each group.drills as item (item.id)}
						<option value={item.id}>{item.title}</option>
					{/each}
				</optgroup>
			{/each}
		</select>
		{#if drill}
			<Badge level={drill.level}>{levelLabel(lang, drill.level)}</Badge>
		{/if}
	</div>

	{#if drill}
		<p class="m-0">
			{drill.prompt}
			<span class="text-[0.85rem] text-fg-muted">({drill.id})</span>
		</p>
		<div class="grid gap-1.5 font-mono text-[0.83rem]">
			{#each drill.examples as [input, output], index (index)}
				<div class="flex gap-2 overflow-x-auto whitespace-nowrap">
					<span class={input ? '' : 'text-fg-muted'}>
						{input || m['drills.baseState']({}, { locale: lang })}
					</span>
					<span class="text-fg-muted">→</span>
					<span class="whitespace-pre">{output}</span>
				</div>
			{/each}
		</div>
	{/if}

	<CodeEditor
		bind:value={code}
		language={editorLanguage}
		label={m['sandbox.editorLabel']({ runtime: runtime.label }, { locale: lang })}
	/>

	<div class="flex flex-wrap items-center gap-2.5">
		<Button variant="primary" disabled={busy || !ready || !code.trim()} onclick={execute}>
			{busy ? m['sandbox.running']({}, { locale: lang }) : m['sandbox.run']({}, { locale: lang })}
		</Button>
		{#if drill}
			<Button disabled={busy || !ready || !code.trim()} onclick={test}>
				{m['sandbox.test']({}, { locale: lang })}
			</Button>
			<Button variant="ghost" onclick={reveal}>{m['drills.solution']({}, { locale: lang })}</Button>
		{/if}
		<Button variant="ghost" disabled={busy} onclick={reset}>
			{m['sandbox.clearOutput']({}, { locale: lang })}
		</Button>
		{#if !ready}
			<span class="text-[0.8rem] text-fg-muted">
				{runtimeStore.status === 'failed'
					? m['sandbox.notReadyFailed']({}, { locale: lang })
					: m['sandbox.notReady']({}, { locale: lang })}
			</span>
		{/if}
	</div>

	{#if error}
		<div
			class="rounded-r-lg border-l-[3px] border-danger bg-danger-soft px-3.5 py-2.5 text-[0.9rem]"
		>
			<strong>{m['sandbox.error']({}, { locale: lang })}</strong>
			<span class="wrap-break-word whitespace-pre-wrap">{error}</span>
		</div>
	{/if}

	{#if free}
		<div class="space-y-[0.9rem]">
			{#if free.stdout}
				<div>
					<p class="mt-0 mb-1.5 text-[0.85rem] text-fg-muted">
						{m['sandbox.output']({}, { locale: lang })}
					</p>
					<pre class="m-0"><code>{free.stdout}</code></pre>
				</div>
			{/if}
			{#if free.stderr}
				<div>
					<p class="mt-0 mb-1.5 text-[0.85rem] text-fg-muted">
						{m['sandbox.errors']({}, { locale: lang })}
					</p>
					<pre class="m-0 bg-danger-soft text-fg"><code>{free.stderr}</code></pre>
				</div>
			{/if}
			{#if !free.stdout && !free.stderr}
				<p class="m-0 text-[0.85rem] text-fg-muted">
					{m['sandbox.noOutput']({}, { locale: lang })}
				</p>
			{/if}
			<p class="m-0 text-[0.85rem] text-fg-muted">
				{m['sandbox.exit']({ code: free.exitCode ?? '—', ms: free.ms }, { locale: lang })}
			</p>
		</div>
	{/if}

	{#if report}
		<DrillReport {report} examples={drill?.examples ?? []} />
	{/if}

	{#if runtimeStore.prelude}
		<details class="text-[0.85rem] text-fg-muted">
			<summary>{m['sandbox.prelude']({}, { locale: lang })}</summary>
			<pre class="mt-2 mb-0"><code>{runtimeStore.prelude}</code></pre>
		</details>
	{/if}

	<p class="m-0 text-[0.85rem] text-fg-muted">
		{m['sandbox.noteBefore']({ mb: Math.round(runtime.bytes / 1e6) }, { locale: lang })}
		<a href={resolve('/[lang]/[track]/drills', { lang, track: track.slug })}>
			{m['sandbox.noteLink']({}, { locale: lang })}
		</a>{m['sandbox.noteAfter']({}, { locale: lang })}
		{runtimeStore.version
			? m['sandbox.interpreter']({ version: runtimeStore.version }, { locale: lang })
			: ''}
	</p>
</div>
