<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Button from '#lib/components/Button.svelte';
	import Inline from '#lib/components/Inline.svelte';
	import TrackCard from '#lib/components/TrackCard.svelte';
	import { getLocale, m } from '#lib/i18n/index.ts';
	import { kindOf, plannedTracks, trackKinds, type TrackKind } from '#lib/tracks/catalog.ts';
	import { tracksFor } from '#lib/tracks/index.ts';

	const lang = $derived(getLocale(page.params.lang));
	const tracks = $derived(tracksFor(lang));
	const first = $derived(tracks[0]);

	const totals = $derived(
		tracks.reduce(
			(sum, track) => ({
				questions: sum.questions + track.questions.length,
				drills: sum.drills + track.drills.length,
				themes: sum.themes + track.themes.length
			}),
			{ questions: 0, drills: 0, themes: 0 }
		)
	);

	const stats = $derived([
		{ value: totals.questions, label: m['stat.questions']({}, { locale: lang }) },
		{ value: totals.drills, label: m['stat.drills']({}, { locale: lang }) },
		{ value: totals.themes, label: m['stat.themes']({}, { locale: lang }) },
		{ value: tracks.length, label: m['stat.tracks']({}, { locale: lang }) }
	]);

	const kindLabels = $derived<Record<TrackKind, string>>({
		language: m['home.tracks.kind.language']({}, { locale: lang }),
		platform: m['home.tracks.kind.platform']({}, { locale: lang }),
		framework: m['home.tracks.kind.framework']({}, { locale: lang }),
		orm: m['home.tracks.kind.orm']({}, { locale: lang })
	});

	/** The shipped tracks, then the announced ones, group by group. */
	const groups = $derived(
		trackKinds
			.map((kind) => ({
				kind,
				label: kindLabels[kind],
				tracks: tracks.filter((track) => kindOf(track.slug) === kind),
				planned: plannedTracks
					.filter((planned) => planned.kind === kind)
					.map((planned) => ({ ...planned, blurb: planned.blurb[lang] }))
			}))
			.filter((group) => group.tracks.length > 0 || group.planned.length > 0)
	);

	const soon = $derived(m['home.tracks.soon']({}, { locale: lang }));

	const steps = $derived([
		{
			title: m['home.how.1.title']({}, { locale: lang }),
			text: m['home.how.1']({}, { locale: lang })
		},
		{
			title: m['home.how.2.title']({}, { locale: lang }),
			text: m['home.how.2']({}, { locale: lang })
		},
		{
			title: m['home.how.3.title']({}, { locale: lang }),
			text: m['home.how.3']({}, { locale: lang })
		}
	]);

	/** Tokens, not a string: the terminal keeps its colours without re-parsing. */
	const terminal = $derived([
		[{ text: m['home.term.comment']({}, { locale: lang }), tone: 'text-white/30' }],
		[
			{ text: 'def ', tone: 'text-[#ff7b72]' },
			{ text: 'fib', tone: 'text-[#d2a8ff]' },
			{ text: '(n, acc=(0, 1)):', tone: 'text-code-fg' }
		],
		[
			{ text: '    if ', tone: 'text-[#ff7b72]' },
			{ text: 'n == 0:', tone: 'text-code-fg' }
		],
		[
			{ text: '        return ', tone: 'text-[#ff7b72]' },
			{ text: 'acc[0]', tone: 'text-code-fg' }
		],
		[{ text: '    a, b = acc', tone: 'text-code-fg' }],
		[
			{ text: '    return ', tone: 'text-[#ff7b72]' },
			{ text: 'fib(n-1, (b, a+b))', tone: 'text-code-fg' }
		],
		[
			{ text: '>>> ', tone: 'text-accent' },
			{ text: 'fib(10)', tone: 'text-code-fg' }
		]
	]);
</script>

<svelte:head>
	<title>{m['home.title']({}, { locale: lang })}</title>
	<meta name="description" content={m['home.description']({}, { locale: lang })} />
</svelte:head>

<!-- Hero -->
<section class="relative isolate pt-0 pb-12 sm:pt-4 sm:pb-16">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute -top-32 left-1/2 -z-10 h-104 w-full -translate-x-1/2 bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-70 sm:w-208"
	></div>

	<!--
			`grid-cols-1` is explicit on purpose: an implicit column is sized to the
			max-content of its widest item, which is the terminal's longest code line,
			and that overflowed every phone.
		-->
	<div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
		<div>
			<p
				class="m-0 inline-flex items-center gap-2 rounded-full border border-line bg-bg-soft px-3 py-1 font-mono text-[0.72rem] font-bold tracking-[0.14em] text-accent uppercase max-sm:text-[0.64rem] max-sm:tracking-[0.06em]"
			>
				<span class="size-1.5 animate-pulse rounded-full bg-accent"></span>
				{m['home.kicker']({}, { locale: lang })}
			</p>

			<!--
				Two lines, never three: "Stay a dev." and "Stay sharp." are short, so
				the cap is set by the layout, not by an overflow. It still has to fit a
				320 px phone and the desktop grid's left column.
			-->
			<h1
				class="mt-4 text-[clamp(2.1rem,9vw,4rem)] leading-[1.02] font-extrabold tracking-[-0.045em]"
			>
				<span class="block text-fg">{m['home.hero.1']({}, { locale: lang })}</span>
				<span
					class="block bg-linear-to-br from-accent via-accent to-fg-muted bg-clip-text text-transparent"
				>
					{m['home.hero.2']({}, { locale: lang })}
				</span>
			</h1>

			<p class="mt-5 max-w-136 text-[1.02rem] leading-relaxed text-fg-muted">
				<Inline text={m['home.lede']({}, { locale: lang })} />
			</p>

			<p class="mt-3 max-w-136 text-[0.92rem] leading-relaxed text-fg-muted">
				{m['home.ledeShort']({}, { locale: lang })}
			</p>

			{#if first}
				<div class="mt-7 flex flex-wrap items-center gap-2.5">
					<Button variant="primary" href={resolve('/[lang]/[track]', { lang, track: first.slug })}>
						{m['home.cta.start']({}, { locale: lang })}
					</Button>
					<Button href="#tracks">
						{m['home.cta.tracks']({}, { locale: lang })}
					</Button>
				</div>
			{/if}
		</div>

		<!-- A terminal, because that is what the sandbox actually gives you -->
		<div class="relative">
			<div
				aria-hidden="true"
				class="absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-60 blur-2xl"
			></div>
			<div
				class="overflow-hidden rounded-(--radius) border border-line bg-code-bg shadow-[0_35px_90px_-40px_rgb(0_0_0/0.85)]"
			>
				<div class="flex items-center gap-1.5 border-b border-white/10 px-3.5 py-2.5">
					<span class="size-2.5 rounded-full bg-[#ff5f56]"></span>
					<span class="size-2.5 rounded-full bg-[#ffbd2e]"></span>
					<span class="size-2.5 rounded-full bg-[#27c93f]"></span>
					<span class="ml-auto font-mono text-[0.7rem] text-white/35">fib.py</span>
				</div>
				<pre
					class="m-0 overflow-x-auto p-4 font-mono text-[0.78rem] leading-[1.7] text-code-fg sm:text-[0.84rem]">{#each terminal as line, index (index)}<span
							class="block"
							>{#each line as token, position (position)}<span class={token.tone}>{token.text}</span
								>{/each}</span
						>{/each}<span class="block text-accent"
						>55<span class="animate-pulse text-code-fg/60">▌</span></span
					></pre>
			</div>
		</div>
	</div>
</section>

<!-- What is already in there -->
<section class="mb-14">
	<h2 class="mb-3 text-[0.75rem] font-bold tracking-[0.16em] text-fg-muted uppercase">
		{m['home.stats.title']({}, { locale: lang })}
	</h2>
	<div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
		{#each stats as stat (stat.label)}
			<div class="rounded-(--radius) border border-line bg-bg-soft px-4 py-3.5">
				<div class="text-[1.6rem] leading-none font-extrabold text-fg tabular-nums">
					{stat.value}
				</div>
				<div class="mt-1.5 text-[0.72rem] tracking-[0.12em] text-fg-muted uppercase">
					{stat.label}
				</div>
			</div>
		{/each}
	</div>
</section>

<!-- Tracks. `id` is the target of the secondary CTA in the hero. -->
<section id="tracks" class="mb-14 scroll-mt-24">
	<div class="mb-4 flex flex-wrap items-end justify-between gap-2">
		<h2 class="m-0 text-[1.4rem] font-bold tracking-tight">
			{m['home.tracks.title']({}, { locale: lang })}
		</h2>
		<p class="m-0 max-w-xl text-[0.85rem] text-fg-muted">
			{m['home.tracks.lede']({}, { locale: lang })}
		</p>
	</div>
	<div class="flex flex-col gap-7">
		{#each groups as group (group.kind)}
			<div>
				<h3
					class="mb-3 flex items-center gap-3 font-mono text-[0.72rem] font-bold tracking-[0.14em] text-fg-muted uppercase"
				>
					{group.label}
					<span aria-hidden="true" class="h-px flex-1 bg-line"></span>
					<span class="font-mono text-[0.7rem] tabular-nums">
						{group.tracks.length + group.planned.length}
					</span>
				</h3>
				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
					{#each group.tracks as track (track.slug)}
						<TrackCard
							slug={track.slug}
							label={track.label}
							blurb={track.blurb}
							href={resolve('/[lang]/[track]', { lang, track: track.slug })}
							runtime={track.runtime.label}
							counts={m['home.counts'](
								{
									questions: track.questions.length,
									drills: track.drills.length,
									themes: track.themes.length
								},
								{ locale: lang }
							)}
						/>
					{/each}
					{#each group.planned as track (track.slug)}
						<TrackCard slug={track.slug} label={track.label} blurb={track.blurb} {soon} />
					{/each}
				</div>
			</div>
		{/each}
	</div>
</section>

<!-- How it works -->
<section>
	<h2 class="mb-4 text-[1.4rem] font-bold tracking-tight">
		{m['home.how.title']({}, { locale: lang })}
	</h2>
	<ol class="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-3">
		{#each steps as step, index (step.title)}
			<li class="rounded-(--radius) border border-line bg-bg-soft p-5">
				<span
					class="mb-3 grid size-8 place-items-center rounded-lg bg-accent-soft font-mono text-[0.85rem] font-bold text-accent"
				>
					{index + 1}
				</span>
				<h3 class="m-0 text-[1rem] font-bold">{step.title}</h3>
				<p class="mt-1.5 mb-0 text-[0.86rem] leading-relaxed text-fg-muted">{step.text}</p>
			</li>
		{/each}
	</ol>
</section>
