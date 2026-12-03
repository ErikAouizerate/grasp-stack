<script lang="ts">
	import { page } from '$app/state';
	import { getLocale, levelLabel, m } from '#lib/i18n/index.ts';
	import { requireTrack } from '#lib/tracks/index.ts';
	import { makeRng, pick } from '#lib/random.ts';
	import type { Drill, Token } from '#lib/types.ts';
	import Badge from '#lib/components/Badge.svelte';
	import Inline from '#lib/components/Inline.svelte';
	import Button from '#lib/components/Button.svelte';
	import Chip from '#lib/components/Chip.svelte';

	const lang = getLocale(page.params.lang);
	const track = requireTrack(page.params.track ?? '', lang);
	const { themes, drills, drillsByTheme, themeLabel, normalizeCode, drillSolution, paletteFor } =
		track;

	const ALL = 'tous';

	let filter = $state<string>(ALL);
	let openId = $state<string | null>(null);
	let mode = $state<'jetons' | 'clavier'>('jetons');
	let selected = $state<Token[]>([]);
	let palette = $state<Token[]>([]);
	let result = $state<'correct' | 'wrong' | 'revealed' | null>(null);
	let typed = $state('');

	const visible = $derived(filter === ALL ? drills : (drillsByTheme[filter] ?? []));
	/**
	 * One list, two shapes: all themes with a heading each, or the filtered
	 * theme alone. The list item markup exists once.
	 */
	const sections = $derived(
		filter === ALL
			? themes
					.map((theme) => ({ title: theme.title, items: drillsByTheme[theme.slug] ?? [] }))
					.filter((section) => section.items.length > 0)
			: [{ title: null, items: visible }]
	);
	const drill = $derived(drills.find((item) => item.id === openId) ?? null);
	const solution = $derived(drill ? drillSolution(drill) : '');
	const usedKeys = $derived(new Set(selected.map((item) => item.key)));

	const listItem =
		'flex w-full cursor-pointer items-center gap-[0.7rem] rounded-[10px] border border-line bg-bg-soft px-3.5 py-2.5 text-left text-fg hover:border-accent';
	const token =
		'max-w-full cursor-pointer rounded-[7px] border border-line bg-bg-soft px-2 py-1 font-mono text-[0.82rem] text-fg break-words';
	const answerZone = $derived(
		[
			'flex min-h-[4.2rem] flex-wrap content-start items-start gap-1.5 rounded-[10px] border-[1.5px] border-dashed px-2.5 py-2',
			result === 'correct'
				? 'border-ok bg-ok-soft'
				: result === 'wrong'
					? 'border-danger bg-danger-soft'
					: 'border-line bg-bg-sunk'
		].join(' ')
	);

	function seed(text: string): number {
		let hash = 2166136261;
		for (const char of text) {
			hash ^= char.charCodeAt(0);
			hash = Math.imul(hash, 16777619);
		}
		return hash >>> 0;
	}

	function open(item: Drill) {
		openId = item.id;
		mode = 'jetons';
		selected = [];
		typed = '';
		result = null;
		palette = paletteFor(item, makeRng(seed(item.id)));
	}

	function close() {
		openId = null;
	}

	function tap(entry: Token) {
		if (result === 'correct') return;
		result = null;
		selected = [...selected, entry];
	}

	function remove(index: number) {
		if (result === 'correct') return;
		selected = selected.filter((_, position) => position !== index);
		result = null;
	}

	function reset() {
		selected = [];
		typed = '';
		result = null;
	}

	function check() {
		if (!drill) return;
		if (mode === 'jetons') {
			const ok =
				selected.length === drill.answer.length &&
				selected.every((entry, index) => entry.token === drill.answer[index]);
			result = ok ? 'correct' : 'wrong';
		} else {
			result = normalizeCode(typed) === normalizeCode(solution) ? 'correct' : 'wrong';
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
				The context comes first: on a drill whose `signature` declares the tables
				and their rows, the expected output is unreadable without it.
			-->
			{#if drill.signature}
				<pre><code>{drill.signature}</code></pre>
			{/if}

			<div class="grid gap-1.5 font-mono text-[0.83rem]">
				<!--
					The setup may be empty: a drill whose answer runs against the state its
					`signature` declares has no case to add. Index keys, because two rows can
					share that empty setup.
				-->
				{#each drill.examples as [input, output], index (index)}
					<div class="flex gap-2 overflow-x-auto whitespace-nowrap">
						<span class={input ? '' : 'text-fg-muted'}>
							{input || m['drills.baseState']({}, { locale: lang })}
						</span>
						<span class="text-fg-muted">→</span>
						<span>{output}</span>
					</div>
				{/each}
			</div>

			{#if !drill.signature}
				<div class="text-[0.85rem] text-fg-muted">
					{m['drills.declaration']({}, { locale: lang })}
				</div>
			{/if}

			<div class="flex flex-wrap items-center gap-2.5 text-[0.85rem]">
				<Chip pressed={mode === 'jetons'} onclick={() => ((mode = 'jetons'), reset())}>
					{m['drills.tokens']({}, { locale: lang })}
				</Chip>
				<Chip pressed={mode === 'clavier'} onclick={() => ((mode = 'clavier'), reset())}>
					{m['drills.keyboard']({}, { locale: lang })}
				</Chip>
			</div>

			{#if mode === 'jetons'}
				<div class={answerZone}>
					{#each selected as entry, index (index)}
						<button
							type="button"
							class="{token} border-accent bg-accent-soft"
							onclick={() => remove(index)}
							aria-label={m['drills.remove']({}, { locale: lang })}
						>
							{entry.token === '\n' ? '⏎' : entry.token}
						</button>
					{:else}
						<span class="text-[0.85rem] text-fg-muted italic">
							{m['drills.placeholder']({}, { locale: lang })}
						</span>
					{/each}
				</div>

				<div class="flex flex-wrap gap-[0.4rem]">
					{#each palette as entry (entry.key)}
						{@const used = usedKeys.has(entry.key)}
						<button
							type="button"
							class="{token} {used ? 'opacity-30' : 'hover:border-accent'}"
							disabled={used}
							onclick={() => tap(entry)}
						>
							{entry.token === '\n' ? '⏎' : entry.token}
						</button>
					{/each}
				</div>
			{:else}
				<textarea
					class="w-full resize-y rounded-[10px] border border-line bg-bg-sunk p-2.5 font-mono text-[0.9rem] leading-relaxed text-fg focus:outline-2 focus:-outline-offset-1 focus:outline-accent"
					rows="4"
					bind:value={typed}
					spellcheck="false"
					autocapitalize="off"
					autocorrect="off"
					placeholder={m['drills.typedPlaceholder']({}, { locale: lang })}></textarea>
			{/if}

			<div class="flex flex-wrap items-center gap-2.5">
				<Button
					variant="primary"
					disabled={mode === 'jetons' ? selected.length === 0 : typed.trim() === ''}
					onclick={check}
				>
					{m['drills.validate']({}, { locale: lang })}
				</Button>
				<Button onclick={reset}>{m['drills.clear']({}, { locale: lang })}</Button>
				<Button variant="ghost" onclick={() => (result = 'revealed')}>
					{m['drills.solution']({}, { locale: lang })}
				</Button>
				{#if result === 'correct'}
					<Button class="ml-auto" onclick={nextDrill}>
						{m['drills.next']({}, { locale: lang })}
					</Button>
				{/if}
			</div>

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
					<pre class="m-0"><code>{solution}</code></pre>
				</div>
			{/if}
		</div>
	</div>
{/if}
