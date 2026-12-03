<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Button from '#lib/components/Button.svelte';
	import { getLocale, m } from '#lib/i18n/index.ts';
	import { trackSlugs } from '#lib/tracks/index.ts';

	// A 404 under `/[lang]/...` knows its locale; a stray URL falls back to the
	// default one, which is what the rest of the site does.
	const lang = getLocale(page.params.lang);
	const status = $derived(page.status);
</script>

<svelte:head>
	<title>{status} — Grasp Stack</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="mx-auto max-w-160 py-10">
	<p class="m-0 font-mono text-[0.8rem] tracking-[0.14em] text-fg-muted uppercase">
		{m['error.headline']({ status }, { locale: lang })}
	</p>
	<h1 class="mt-2 mb-3">{m['error.title']({}, { locale: lang })}</h1>
	<p class="text-fg-muted">{page.error?.message ?? m['error.fallback']({}, { locale: lang })}</p>

	<div class="mt-6 flex flex-wrap gap-2.5">
		<Button variant="primary" href={resolve('/[lang]', { lang })}>
			{m['error.home']({}, { locale: lang })}
		</Button>
		{#each trackSlugs as slug (slug)}
			<Button href={resolve('/[lang]/[track]/cheatsheet', { lang, track: slug })}>
				{m['error.sheet']({}, { locale: lang })}
			</Button>
		{/each}
	</div>
</section>
