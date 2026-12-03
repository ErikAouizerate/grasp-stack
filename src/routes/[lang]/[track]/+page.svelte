<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getLocale, m } from '#lib/i18n/index.ts';
	import { requireTrack } from '#lib/tracks/index.ts';

	const lang = getLocale(page.params.lang);
	const track = requireTrack(page.params.track ?? '', lang);
	const { themes, questions, drills } = track;

	const sections = [
		{
			route: '/[lang]/[track]/cheatsheet',
			label: m['nav.cheatsheet'],
			text: m['track.cheatsheet.text'],
			action: m['track.cheatsheet.action'],
			count: themes.length
		},
		{
			route: '/[lang]/[track]/qcm',
			label: m['nav.qcm'],
			text: m['track.qcm.text'],
			action: m['track.qcm.action'],
			count: questions.length
		},
		{
			route: '/[lang]/[track]/drills',
			label: m['nav.drills'],
			text: m['track.drills.text'],
			action: m['track.drills.action'],
			count: drills.length
		},
		{
			route: '/[lang]/[track]/sandbox',
			label: m['nav.sandbox'],
			text: m['track.sandbox.text'],
			action: m['track.sandbox.action'],
			count: 0
		}
	] as const;

	const steps = [m['track.how.1'], m['track.how.2'], m['track.how.3'], m['track.how.4']];

	const tile =
		'block rounded-[var(--radius)] border border-line bg-bg-soft px-4 py-3.5 text-inherit no-underline transition-colors hover:border-accent';
	const card =
		'rounded-[var(--radius)] border border-line bg-bg-soft p-[clamp(0.9rem,2.5vw,1.4rem)]';
	const stat = 'flex min-w-[5.5rem] flex-col gap-0.5 rounded-[10px] bg-bg-sunk px-3.5 py-2.5';
</script>

<svelte:head>
	<title>{track.label} — Grasp Stack</title>
	<meta
		name="description"
		content={m['track.description']({ label: track.label }, { locale: lang })}
	/>
</svelte:head>

<section class="mb-8 space-y-[0.9rem]">
	<p class="text-[0.85rem] tracking-[0.08em] text-fg-muted uppercase">
		{track.label} · {track.tagline}
	</p>
	<h1 class="m-0">{m['track.title']({ label: track.label }, { locale: lang })}</h1>
	<p class="max-w-184 text-[1.02rem] text-fg-muted">
		{m['track.lede']({ runtime: track.runtime.label }, { locale: lang })}
	</p>
</section>

<div class="grid gap-3 sm:grid-cols-2">
	{#each sections as section (section.route)}
		<a class={tile} href={resolve(section.route, { lang, track: track.slug })}>
			<h3 class="mb-1 text-base">{section.label({}, { locale: lang })}</h3>
			<p class="m-0 text-[0.85rem] text-fg-muted">
				{section.text({ n: section.count, runtime: track.runtime.label }, { locale: lang })}
			</p>
			<p class="mt-3 mb-0 text-[0.85rem] font-semibold text-accent">
				{section.action({}, { locale: lang })} →
			</p>
		</a>
	{/each}
</div>

<section class="{card} mt-6 space-y-[0.9rem]">
	<h2 class="m-0 text-[1.05rem]">{m['track.how']({}, { locale: lang })}</h2>
	<ol class="m-0 list-decimal pl-5 text-fg-muted">
		{#each steps as step (step)}
			<li>{step({}, { locale: lang })}</li>
		{/each}
	</ol>
</section>

<section class="mt-6 flex flex-wrap items-center gap-2.5">
	<div class={stat}>
		<b class="text-[1.25rem]">{questions.length}</b>
		<span class="text-[0.78rem] text-fg-muted">{m['stat.questions']({}, { locale: lang })}</span>
	</div>
	<div class={stat}>
		<b class="text-[1.25rem]">{drills.length}</b>
		<span class="text-[0.78rem] text-fg-muted">{m['stat.drills']({}, { locale: lang })}</span>
	</div>
	<div class={stat}>
		<b class="text-[1.25rem]">{themes.length}</b>
		<span class="text-[0.78rem] text-fg-muted">{m['stat.themes']({}, { locale: lang })}</span>
	</div>
</section>
