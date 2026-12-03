<script lang="ts">
	import Markdown from '#lib/components/Markdown.svelte';
	import Button from '#lib/components/Button.svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getLocale, m } from '#lib/i18n/index.ts';
	import { requireTrack } from '#lib/tracks/index.ts';

	let { data } = $props();

	const lang = getLocale(page.params.lang);
	const track = requireTrack(page.params.track ?? '', lang);
	const themeHref = (slug: string) =>
		resolve('/[lang]/[track]/cheatsheet/[slug]', { lang, track: track.slug, slug });
</script>

<svelte:head>
	<title>{data.theme.title} — {track.label} — Grasp Stack</title>
	<meta name="description" content={data.theme.blurb} />
</svelte:head>

<p class="text-[0.85rem]">
	<a href={resolve('/[lang]/[track]/cheatsheet', { lang, track: track.slug })}>
		{m['cheatsheet.all']({}, { locale: lang })}
	</a>
</p>

<header class="mb-5 space-y-[0.9rem]">
	<h1 class="mb-1">{data.theme.title}</h1>
	<p class="m-0 text-fg-muted">{data.theme.blurb}</p>
</header>

<article class="rounded-(--radius) border border-line bg-bg-soft p-[clamp(0.9rem,2.5vw,1.4rem)]">
	<Markdown source={data.content} />
</article>

<nav class="mt-5 flex flex-wrap items-center gap-2.5">
	{#if data.prev}
		<Button size="sm" href={themeHref(data.prev.slug)}>← {data.prev.title}</Button>
	{/if}
	{#if data.next}
		<Button size="sm" href={themeHref(data.next.slug)} class="ml-auto">{data.next.title} →</Button>
	{/if}
</nav>
