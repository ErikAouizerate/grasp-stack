<script lang="ts">
	import { page } from '$app/state';
	import { highlightCode } from '#lib/highlight.ts';
	import { getLocale, levelLabel, m, runtimeFailureLabel } from '#lib/i18n/index.ts';
	import { requireTrack } from '#lib/tracks/index.ts';
	import { makeRng, pick } from '#lib/random.ts';
	import { runtimeModule, runtimeStore } from '#lib/runtime/state.svelte.ts';
	import { asFailure, type DrillReport as DrillRun } from '#lib/runtime/types.ts';
	import type { Drill } from '#lib/types.ts';
	import Badge from '#lib/components/Badge.svelte';
	import DrillReport from '#lib/components/DrillReport.svelte';
	import Inline from '#lib/components/Inline.svelte';
	import Button from '#lib/components/Button.svelte';
	import Chip from '#lib/components/Chip.svelte';

	const lang = getLocale(page.params.lang);
	const track = requireTrack(page.params.track ?? '', lang);
	const { themes, drills, drillsByTheme, themeLabel, editorLanguage, drillIndent, drillSource } =
		track;

	const ALL = 'tous';
	/** The tag that gathers the batch a track has just gained: one chip for it. */
	const NEW = 'new';

	let filter = $state<string>(ALL);
	let onlyNew = $state(false);
	let openId = $state<string | null>(null);
	let typed = $state('');
	/** How many hints have been asked for: 0 to `drill.hints.length`. */
	let revealed = $state(0);
	let result = $state<'correct' | 'wrong' | 'revealed' | null>(null);
	/** Which button is running: only `check` grades, explains and reveals. */
	let mode = $state<'check' | 'run' | null>(null);
	let busy = $state(false);
	let report = $state<DrillRun | null>(null);
	let error = $state<string | null>(null);
	let area = $state<HTMLTextAreaElement | null>(null);

	const fresh = $derived(drills.filter((item) => item.tags?.includes(NEW)));
	const visible = $derived(
		(filter === ALL ? drills : (drillsByTheme[filter] ?? [])).filter(
			(item) => !onlyNew || item.tags?.includes(NEW)
		)
	);
	/**
	 * One list, two shapes: all themes with a heading each, or the filtered
	 * theme alone. The list item markup exists once.
	 */
	const sections = $derived(
		filter === ALL
			? themes
					.map((theme) => ({
						title: theme.title,
						items: visible.filter((item) => item.theme === theme.slug)
					}))
					.filter((section) => section.items.length > 0)
			: [{ title: null, items: visible }]
	);
	const drill = $derived(drills.find((item) => item.id === openId) ?? null);
	/** The code the answer runs against: the imports and values, then the signature. */
	const head = $derived(drill ? [...drill.setup, drill.signature].filter(Boolean).join('\n') : '');
	const ready = $derived(runtimeStore.status === 'ready');
	const shown = $derived(drill ? drill.hints.slice(0, revealed) : []);

	const listItem =
		'flex w-full cursor-pointer items-center gap-[0.7rem] rounded-[10px] border border-line bg-bg-soft px-3.5 py-2.5 text-left text-fg hover:border-accent';
	const editor =
		'w-full resize-y rounded-[10px] border border-line bg-bg-sunk p-2.5 font-mono text-[0.9rem] leading-relaxed text-fg tab-4 focus:outline-2 focus:-outline-offset-1 focus:outline-accent';
	/**
	 * Code shown as code: the declaration, the examples and the solution carry the
	 * track's grammar, so they read like the sandbox the answer is executed in.
	 */
	const codeHtml = (text: string) => highlightCode(text, editorLanguage);

	function open(item: Drill) {
		openId = item.id;
		reset();
	}

	function close() {
		openId = null;
	}

	function reset() {
		typed = '';
		revealed = 0;
		result = null;
		mode = null;
		report = null;
		error = null;
	}

	/**
	 * Indentation is the one thing a phone cannot type comfortably, and the
	 * answer is executed, so a body typed flat is a syntax error: Enter carries
	 * the current level over and opens a new one after `:` or `{`.
	 */
	function indent(event: KeyboardEvent) {
		if (event.key !== 'Enter' || !area || drillIndent === 0) return;
		const caret = area.selectionStart;
		const text = area.value;
		if (caret !== area.selectionEnd) return;
		const start = text.lastIndexOf('\n', caret - 1) + 1;
		const line = text.slice(start, caret);
		const level = line.match(/^[ ]*/)?.[0] ?? '';
		const opens = /[:{]$/.test(line.trimEnd());
		const insert = `\n${level}${opens ? ' '.repeat(drillIndent) : ''}`;
		event.preventDefault();
		typed = `${text.slice(0, caret)}${insert}${text.slice(caret)}`;
		area.value = typed;
		area.selectionStart = area.selectionEnd = caret + insert.length;
	}

	/**
	 * Execute the answer, and grade it only when the reader asked for a verdict.
	 *
	 * The typed body becomes a script: the drill's `setup` and `signature` declare
	 * the imports and the function, `drillSource` wraps the answer in them, and the
	 * interpreter decides. A second spelling of the same answer passes because it
	 * returns the same values, and a wrong one fails with what it actually
	 * returned.
	 *
	 * `run` is the same execution without the verdict: it shows what each example
	 * returned and nothing else, so a reader can iterate without the reference
	 * appearing under their code. `check` is what decides, explains the trap and
	 * reveals the solution.
	 */
	async function execute(asked: 'check' | 'run') {
		if (!drill || busy) return;
		result = null;
		report = null;
		error = null;
		busy = true;
		mode = asked;
		try {
			const module = runtimeModule();
			if (!module) {
				const failure = runtimeStore.failure;
				error = failure
					? `${runtimeFailureLabel(lang, failure.code)}${failure.detail ? ` — ${failure.detail}` : ''}`
					: m['drills.notReady']({}, { locale: lang });
				return;
			}
			const run = await module.runDrill(drillSource({ ...drill, solution: typed }), drill.examples);
			report = run;
			if (asked === 'check') {
				const failed =
					run.stage !== 'ok' || (run.results ?? []).some((item) => item.status === 'fail');
				result = failed ? 'wrong' : 'correct';
			}
		} catch (problem) {
			const failure = asFailure(problem);
			error = failure.detail
				? `${runtimeFailureLabel(lang, failure.code)} — ${failure.detail}`
				: runtimeFailureLabel(lang, failure.code);
		} finally {
			busy = false;
		}
	}

	function nextDrill() {
		const position = visible.findIndex((item) => item.id === openId);
		open(visible[(position + 1) % visible.length]);
	}

	function randomDrill() {
		open(pick(visible, makeRng(Date.now())));
	}
</script>

<!-- eslint-disable svelte/no-at-html-tags -- highlight.js output over repository code: declaration, examples and solution, never the typed answer -->
<svelte:head>
	<title>{m['drills.headTitle']({ label: track.label }, { locale: lang })}</title>
	<meta name="description" content={m['drills.lede']({}, { locale: lang })} />
</svelte:head>

{#if !drill}
	<h1>{m['drills.title']({}, { locale: lang })}</h1>
	<p class="max-w-176 text-fg-muted">{m['drills.lede']({}, { locale: lang })}</p>

	<div class="my-4 flex flex-wrap items-center gap-2.5">
		<Chip pressed={filter === ALL} onclick={() => (filter = ALL)}>
			{m['drills.all']({ n: drills.length }, { locale: lang })}
		</Chip>
		{#if fresh.length}
			<Chip pressed={onlyNew} onclick={() => (onlyNew = !onlyNew)}>
				{m['drills.new']({ n: fresh.length }, { locale: lang })}
			</Chip>
		{/if}
		{#each themes as theme (theme.slug)}
			{#if drillsByTheme[theme.slug]?.length}
				<Chip pressed={filter === theme.slug} onclick={() => (filter = theme.slug)}>
					{theme.title} ({drillsByTheme[theme.slug].length})
				</Chip>
			{/if}
		{/each}
		<Button size="sm" variant="primary" onclick={randomDrill}>
			{m['drills.random']({}, { locale: lang })}
		</Button>
	</div>

	{#each sections as section (section.title ?? 'filtered')}
		{#if section.title}
			<h2 class="mt-7">{section.title}</h2>
		{/if}
		<ul class="m-0 list-none space-y-[0.9rem] p-0">
			{#each section.items as item (item.id)}
				<li>
					<button type="button" class={listItem} onclick={() => open(item)}>
						<span class="min-w-0 flex-1">
							<strong class="block text-[0.94rem] font-semibold wrap-break-word">
								{item.title}
							</strong>
							<span class="text-[0.8rem] text-fg-muted">{item.prompt}</span>
						</span>
						<Badge level={item.level}>{levelLabel(lang, item.level)}</Badge>
					</button>
				</li>
			{/each}
		</ul>
	{/each}
{:else}
	<div class="space-y-[0.9rem]">
		<div class="flex flex-wrap items-center gap-2.5">
			<Button size="sm" variant="ghost" onclick={close}>
				{m['drills.back']({}, { locale: lang })}
			</Button>
			<Badge level={drill.level}>{levelLabel(lang, drill.level)}</Badge>
			<span class="text-[0.85rem] text-fg-muted">{themeLabel(drill.theme)}</span>
			<Button size="sm" variant="ghost" class="ml-auto" onclick={nextDrill}>
				{m['drills.next']({}, { locale: lang })}
			</Button>
		</div>

		<div
			class="space-y-[0.9rem] rounded-(--radius) border border-line bg-bg-soft p-[clamp(0.9rem,2.5vw,1.4rem)]"
		>
			<h1 class="m-0 text-[1.35rem]">{drill.title}</h1>
			<p class="m-0"><Inline text={drill.prompt} /></p>

			<!--
				The context comes first: the imports the answer reads, then the line that
				opens the declaration. The expected values are unreadable without it, and
				the editor below only asks for the body.
			-->
			{#if head}
				<pre><code>{@html codeHtml(head)}</code></pre>
			{/if}

			<!--
				What the drill program imports without the answer declaring it: the harness
				prelude. A track whose answers lean on it (Go: `strings`, `sort`, …) has to
				show it, or the reader cannot tell what is in scope.
			-->
			{#if runtimeStore.prelude}
				<details class="text-[0.85rem] text-fg-muted">
					<summary>{m['sandbox.prelude']({}, { locale: lang })}</summary>
					<pre class="mt-2 mb-0"><code>{runtimeStore.prelude}</code></pre>
				</details>
			{/if}

			<div class="grid gap-1.5 font-mono text-[0.83rem]">
				<!--
					The setup may be empty: a drill whose answer runs against the state its
					`signature` declares has no case to add. Index keys, because two rows can
					share that empty setup.
				-->
				{#each drill.examples as [input, output], index (index)}
					<div class="flex gap-2 overflow-x-auto whitespace-nowrap">
						{#if input}
							<span>{@html codeHtml(input)}</span>
						{:else}
							<span class="text-fg-muted">
								{m['drills.baseState']({}, { locale: lang })}
							</span>
						{/if}
						<span class="text-fg-muted">→</span>
						<span class="whitespace-pre">{output}</span>
					</div>
				{/each}
			</div>

			{#if !drill.signature}
				<div class="text-[0.85rem] text-fg-muted">
					{m['drills.declaration']({}, { locale: lang })}
				</div>
			{/if}

			<!--
				The hints come before the editor: reading them is the point, and hiding
				them behind the fold would push the thing they guide out of view.
			-->
			{#if shown.length}
				<ol class="m-0 list-decimal space-y-1 pl-5 text-[0.9rem] text-fg-muted">
					{#each shown as hint, index (index)}
						<li><Inline text={hint} /></li>
					{/each}
				</ol>
			{/if}

			<textarea
				class={editor}
				rows="4"
				bind:this={area}
				bind:value={typed}
				onkeydown={indent}
				spellcheck="false"
				autocapitalize="off"
				autocorrect="off"
				aria-label={m['drills.typedPlaceholder']({}, { locale: lang })}
				placeholder={m['drills.typedPlaceholder']({}, { locale: lang })}></textarea>

			<div class="flex flex-wrap items-center gap-2.5">
				<Button
					variant="primary"
					disabled={busy || !ready || typed.trim() === ''}
					onclick={() => execute('check')}
				>
					{mode === 'check' && busy
						? m['drills.checking']({}, { locale: lang })
						: m['drills.validate']({}, { locale: lang })}
				</Button>
				<Button disabled={busy || !ready || typed.trim() === ''} onclick={() => execute('run')}>
					{mode === 'run' && busy
						? m['drills.checking']({}, { locale: lang })
						: m['drills.run']({}, { locale: lang })}
				</Button>
				<Button onclick={reset}>{m['drills.clear']({}, { locale: lang })}</Button>
				{#if revealed < drill.hints.length}
					<Button variant="ghost" onclick={() => (revealed += 1)}>
						{m['drills.hint']({ n: revealed + 1, total: drill.hints.length }, { locale: lang })}
					</Button>
				{/if}
				<Button variant="ghost" onclick={() => (result = 'revealed')}>
					{m['drills.solution']({}, { locale: lang })}
				</Button>
				{#if result === 'correct'}
					<Button class="ml-auto" onclick={nextDrill}>
						{m['drills.next']({}, { locale: lang })}
					</Button>
				{/if}
			</div>

			{#if !ready}
				<p class="m-0 text-[0.8rem] text-fg-muted">
					{runtimeStore.status === 'failed'
						? m['drills.notReadyFailed']({}, { locale: lang })
						: m['drills.notReady']({}, { locale: lang })}
				</p>
			{/if}

			{#if error}
				<div
					class="rounded-r-lg border-l-[3px] border-danger bg-danger-soft px-3.5 py-2.5 text-[0.9rem]"
				>
					<strong>{m['runtime.error']({}, { locale: lang })}</strong>
					<span class="wrap-break-word whitespace-pre-wrap">{error}</span>
				</div>
			{/if}

			<!-- The verdict is what the interpreter printed, one line per example. -->
			{#if report}
				<DrillReport {report} examples={drill.examples} graded={mode !== 'run'} />
			{/if}

			{#if result === 'correct'}
				<div
					class="rounded-r-lg border-l-[3px] border-accent bg-bg-sunk px-3.5 py-2.5 text-[0.9rem]"
				>
					<strong>{m['drills.correct']({}, { locale: lang })}</strong>
					{drill.why}
				</div>
			{:else if result === 'wrong'}
				<div
					class="rounded-r-lg border-l-[3px] border-accent bg-bg-sunk px-3.5 py-2.5 text-[0.9rem]"
				>
					<strong>{m['drills.wrong']({}, { locale: lang })}</strong>
					{drill.why}
				</div>
			{/if}

			{#if result === 'correct' || result === 'wrong' || result === 'revealed'}
				<div>
					<p class="mb-1.5 text-[0.85rem] text-fg-muted">
						{m['drills.solution']({}, { locale: lang })}
					</p>
					<pre class="m-0"><code>{@html codeHtml(drill.solution)}</code></pre>
				</div>
			{/if}
		</div>
	</div>
{/if}
