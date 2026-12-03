<script lang="ts">
	import { page } from '$app/state';
	import { getLocale, levelLabel, m } from '#lib/i18n/index.ts';
	import { requireTrack } from '#lib/tracks/index.ts';
	import { makeRng, shuffled } from '#lib/random.ts';
	import type { GeneratedQuestion, Level, Question } from '#lib/types.ts';
	import Badge from '#lib/components/Badge.svelte';
	import Inline from '#lib/components/Inline.svelte';
	import Button from '#lib/components/Button.svelte';
	import Chip from '#lib/components/Chip.svelte';

	const lang = getLocale(page.params.lang);
	const track = requireTrack(page.params.track ?? '', lang);
	const { themes, byTheme, questions, generateQuestions, shuffleOptions } = track;

	// A theme may document something the QCM does not test (Déboguer): it gets
	// no chip and no questions.
	const quizThemes = themes.filter((theme) => byTheme[theme.slug]?.length);

	// `tous` is the value the filter compares against, the label is translated.
	const levels: ('tous' | Level)[] = ['tous', 'facile', 'moyen', 'difficile'];
	const sizes = [10, 20, 30, 50];
	/** The option letters, so the markup stays a plain array access. */
	const letters = 'ABCD';

	/** One answered question, kept for the review screen. */
	type Answer = { question: Question; picked: number };

	let phase = $state<'setup' | 'run' | 'done'>('setup');
	let chosenThemes = $state<string[]>(quizThemes.map((theme) => theme.slug));
	let size = $state(30);
	let level = $state<'tous' | Level>('tous');

	let session = $state<Question[]>([]);
	let current = $state(0);
	let picked = $state<number | null>(null);
	let results = $state<Answer[]>([]);

	const question = $derived(session[current]);
	const score = $derived(
		results.filter((result) => result.picked === result.question.answer).length
	);
	const poolSize = $derived(
		questions.filter(
			(item) => chosenThemes.includes(item.theme) && (level === 'tous' || item.level === level)
		).length
	);
	const wrong = $derived(results.filter((result) => result.picked !== result.question.answer));

	/** 30 % of a session comes from the value-randomised generators. */
	const generatedSlots = $derived(Math.round(size * 0.3));
	/** What the session will actually contain: the pool can be smaller than asked. */
	const planned = $derived(Math.min(size, poolSize + generatedSlots));

	const card =
		'rounded-[var(--radius)] border border-line bg-bg-soft p-[clamp(0.9rem,2.5vw,1.4rem)]';
	const stat = 'flex min-w-[5.5rem] flex-col gap-0.5 rounded-[10px] bg-bg-sunk px-3.5 py-2.5';
	const explain =
		'rounded-r-lg border-l-[3px] border-accent bg-bg-sunk px-3.5 py-2.5 text-[0.9rem]';

	const optionClass = (index: number): string =>
		[
			'flex w-full cursor-pointer items-start gap-[0.65rem] rounded-[10px] border px-3 py-2.5 text-left text-[0.94rem] text-fg transition-colors disabled:cursor-default',
			picked !== null && index === question?.answer
				? 'border-ok bg-ok-soft'
				: picked === index
					? 'border-danger bg-danger-soft'
					: 'border-line bg-bg-soft hover:enabled:border-accent'
		].join(' ');

	const letterClass = (index: number): string =>
		[
			'grid size-[1.45rem] flex-none place-items-center rounded-md font-mono text-[0.78rem] font-bold',
			picked !== null && index === question?.answer
				? 'bg-ok text-bg'
				: picked === index
					? 'bg-danger text-bg'
					: 'bg-bg-sunk text-fg-muted'
		].join(' ');

	function matchesLevel(item: GeneratedQuestion): boolean {
		return level === 'tous' || item.level === level;
	}

	function toggleTheme(slug: string) {
		chosenThemes = chosenThemes.includes(slug)
			? chosenThemes.filter((item) => item !== slug)
			: [...chosenThemes, slug];
	}

	function start() {
		const rng = makeRng(Date.now());
		const pool = questions.filter(
			(item) => chosenThemes.includes(item.theme) && matchesLevel(item)
		);

		// Generated variants take at most 30 % of the session, and the curated
		// bank fills the rest: asking for 30 questions with a 3-question pool now
		// gives 3+ variants instead of silently dropping the extra slots.
		const perTheme = Math.max(1, Math.ceil(generatedSlots / Math.max(1, chosenThemes.length)));
		const generated: GeneratedQuestion[] = chosenThemes
			.flatMap((theme) => generateQuestions(theme, perTheme, rng))
			.filter(matchesLevel)
			.slice(0, generatedSlots);
		const curated = shuffled(pool, rng).slice(0, Math.max(0, size - generated.length));
		const mix: GeneratedQuestion[] = shuffled([...curated, ...generated], rng);
		session = mix.map((item, index) => ({
			...shuffleOptions(item, rng),
			id: item.id ?? `gen-${index}`
		}));
		current = 0;
		picked = null;
		results = [];
		phase = 'run';
	}

	function reviewWrong() {
		const rng = makeRng(Date.now());
		session = shuffled(
			wrong.map((result) => result.question),
			rng
		);
		current = 0;
		picked = null;
		results = [];
		phase = 'run';
	}

	function answer(index: number) {
		if (picked !== null) return;
		picked = index;
		results.push({ question: session[current], picked: index });
	}

	function next() {
		if (current + 1 < session.length) {
			current += 1;
			picked = null;
		} else {
			phase = 'done';
		}
	}
</script>

<svelte:head>
	<title>{m['qcm.headTitle']({ label: track.label }, { locale: lang })}</title>
	<meta name="description" content={m['qcm.lede']({ n: questions.length }, { locale: lang })} />
</svelte:head>

{#if phase === 'setup'}
	<h1>{m['qcm.title']({}, { locale: lang })}</h1>
	<p class="max-w-176 text-fg-muted">
		{m['qcm.lede']({ n: questions.length }, { locale: lang })}
	</p>

	<div class="{card} mt-6 space-y-[0.9rem]">
		<div>
			<p class="mb-2 text-[0.85rem] text-fg-muted">{m['qcm.themes']({}, { locale: lang })}</p>
			<div class="flex flex-wrap items-center gap-2.5">
				{#each quizThemes as theme (theme.slug)}
					<Chip pressed={chosenThemes.includes(theme.slug)} onclick={() => toggleTheme(theme.slug)}>
						{theme.title}
					</Chip>
				{/each}
			</div>
			<div class="mt-2 flex flex-wrap items-center gap-2.5 text-[0.85rem]">
				<Button
					size="sm"
					variant="ghost"
					onclick={() => (chosenThemes = quizThemes.map((theme) => theme.slug))}
				>
					{m['qcm.all']({}, { locale: lang })}
				</Button>
				<Button size="sm" variant="ghost" onclick={() => (chosenThemes = [])}>
					{m['qcm.none']({}, { locale: lang })}
				</Button>
			</div>
		</div>

		<div>
			<p class="mb-2 text-[0.85rem] text-fg-muted">{m['qcm.level']({}, { locale: lang })}</p>
			<div class="flex flex-wrap items-center gap-2.5">
				{#each levels as option (option)}
					<Chip pressed={level === option} onclick={() => (level = option)}>
						{levelLabel(lang, option)}
					</Chip>
				{/each}
			</div>
		</div>

		<div>
			<p class="mb-2 text-[0.85rem] text-fg-muted">{m['qcm.count']({}, { locale: lang })}</p>
			<div class="flex flex-wrap items-center gap-2.5">
				{#each sizes as option (option)}
					<Chip
						pressed={size === option}
						disabled={option > poolSize + Math.round(option * 0.3)}
						onclick={() => (size = option)}
					>
						{option}
					</Chip>
				{/each}
			</div>
		</div>

		<div class="flex flex-wrap items-center gap-2.5">
			<Button
				variant="primary"
				disabled={chosenThemes.length === 0 || planned === 0}
				onclick={start}
			>
				{m['qcm.start']({ n: planned }, { locale: lang })}
			</Button>
			<span class="text-[0.85rem] text-fg-muted">
				{planned < size
					? m['qcm.poolShort']({ n: planned }, { locale: lang })
					: m['qcm.pool']({ n: poolSize }, { locale: lang })}
			</span>
		</div>
	</div>
{:else if phase === 'run' && question}
	<div class="space-y-[0.9rem]">
		<div class="flex flex-wrap items-center gap-2 text-[0.8rem] text-fg-muted">
			<span>{current + 1} / {session.length}</span>
			<Badge level={question.level}>{levelLabel(lang, question.level)}</Badge>
			<span>{themes.find((theme) => theme.slug === question.theme)?.title}</span>
			{#if question.generated}<Badge>{m['qcm.generated']({}, { locale: lang })}</Badge>{/if}
			<span class="ml-auto">
				{m['qcm.score']({ score, total: results.length }, { locale: lang })}
			</span>
		</div>
		<div class="h-1.5 overflow-hidden rounded-full bg-bg-sunk">
			<span
				class="block h-full bg-accent transition-[width] duration-250"
				style="width: {((current + 1) / session.length) * 100}%"
			></span>
		</div>

		<div class="{card} space-y-[0.9rem]">
			<p class="my-1 text-[1.06rem] font-semibold"><Inline text={question.prompt} /></p>

			<div class="grid gap-2">
				{#each question.options as option, index (index)}
					<button
						type="button"
						class={optionClass(index)}
						disabled={picked !== null}
						onclick={() => answer(index)}
					>
						<span class={letterClass(index)}>{letters[index]}</span>
						<span class="min-w-0 flex-1 wrap-break-word">
							{#if question.mono}<code class="border-0 bg-transparent p-0">
									{option}
								</code>{:else}{option}{/if}
						</span>
					</button>
				{/each}
			</div>

			{#if picked !== null}
				<div class={explain}>
					<strong>
						{picked === question.answer
							? m['qcm.correct']({}, { locale: lang })
							: m['qcm.wrong']({}, { locale: lang })}
					</strong>
					<span class="ml-1">{question.why}</span>
				</div>
			{/if}

			<div class="flex flex-wrap items-center gap-2.5">
				<Button variant="primary" disabled={picked === null} onclick={next}>
					{current + 1 < session.length
						? m['qcm.next']({}, { locale: lang })
						: m['qcm.summary']({}, { locale: lang })}
				</Button>
				{#if picked === null}
					<span class="text-[0.85rem] text-fg-muted">{m['qcm.choose']({}, { locale: lang })}</span>
				{/if}
			</div>
		</div>
	</div>
{:else if phase === 'done'}
	<div class="space-y-[0.9rem]">
		<h1>{m['qcm.review']({}, { locale: lang })}</h1>
		<div class="flex flex-wrap items-center gap-2.5">
			<div class={stat}>
				<b class="text-[1.25rem]">{score} / {results.length}</b>
				<span class="text-[0.78rem] text-fg-muted">{m['qcm.good']({}, { locale: lang })}</span>
			</div>
			<div class={stat}>
				<b class="text-[1.25rem]">{Math.round((score / Math.max(1, results.length)) * 100)}%</b>
				<span class="text-[0.78rem] text-fg-muted">{m['qcm.rate']({}, { locale: lang })}</span>
			</div>
			<div class={stat}>
				<b class="text-[1.25rem]">{wrong.length}</b>
				<span class="text-[0.78rem] text-fg-muted">
					{m['qcm.wrongCount']({}, { locale: lang })}
				</span>
			</div>
		</div>

		{#if wrong.length}
			<div class="{card} space-y-[0.9rem]">
				<h2 class="m-0">{m['qcm.reviewTitle']({}, { locale: lang })}</h2>
				<ul class="m-0 list-none space-y-[0.9rem] p-0">
					{#each wrong as result, index (index)}
						<li class={explain}>
							<div><Inline text={result.question.prompt} /></div>
							<div class="mt-1 text-[0.85rem]">
								{m['qcm.goodAnswer']({}, { locale: lang })}
								<code>{result.question.options[result.question.answer]}</code>
							</div>
							<div class="mt-0.5 text-[0.85rem] text-fg-muted">{result.question.why}</div>
						</li>
					{/each}
				</ul>
			</div>
		{:else}
			<p class="text-fg-muted">{m['qcm.perfect']({}, { locale: lang })}</p>
		{/if}

		<div class="flex flex-wrap items-center gap-2.5">
			<Button variant="primary" onclick={start}>{m['qcm.newSession']({}, { locale: lang })}</Button>
			{#if wrong.length}
				<Button onclick={reviewWrong}>{m['qcm.replay']({}, { locale: lang })}</Button>
			{/if}
			<Button variant="ghost" onclick={() => (phase = 'setup')}>
				{m['qcm.settings']({}, { locale: lang })}
			</Button>
		</div>
	</div>
{/if}
