<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getLocale, m } from '#lib/i18n/index.ts';
	import { requireTrack } from '#lib/tracks/index.ts';

	const lang = getLocale(page.params.lang);
	const track = requireTrack(page.params.track ?? '', lang);
	const { themes, byTheme, drillsByTheme } = track;

	const tile =
		'block rounded-[var(--radius)] border border-line bg-bg-soft px-4 py-3.5 text-inherit no-underline transition-colors hover:border-accent';
</script>

<svelte:head>
	<title>{m['cheatsheet.headTitle']({ label: track.label }, { locale: lang })}</title>
	<meta name="description" content={m['cheatsheet.lede']({}, { locale: lang })} />
</svelte:head>

<h1>{m['cheatsheet.title']({}, { locale: lang })}</h1>
<p class="max-w-176 text-fg-muted">{m['cheatsheet.lede']({}, { locale: lang })}</p>

<div class="mt-6 grid gap-3 sm:grid-cols-2">
	{#each themes as theme (theme.slug)}
		<a
			class={tile}
			href={resolve('/[lang]/[track]/cheatsheet/[slug]', {
				lang,
				track: track.slug,
				slug: theme.slug
			})}
		>
			<h3 class="mb-1 text-base">{theme.title}</h3>
			<p class="m-0 text-[0.85rem] text-fg-muted">{theme.blurb}</p>
			{#if byTheme[theme.slug]?.length || drillsByTheme[theme.slug]?.length}
				<p class="mt-2 mb-0 text-[0.85rem] text-fg-muted">
					{m['cheatsheet.counts'](
						{
							questions: byTheme[theme.slug]?.length ?? 0,
							drills: drillsByTheme[theme.slug]?.length ?? 0
						},
						{ locale: lang }
					)}
				</p>
			{/if}
		</a>
	{/each}
</div>
