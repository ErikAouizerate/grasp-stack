<script lang="ts">
	// The global stylesheet is imported here, not in `+layout.ts`: SvelteKit only
	// links a stylesheet in the prerendered `<head>` when a component imports it,
	// otherwise the browser fetches it from a JS chunk and paints unstyled first.
	import '../app.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { defaultLocale, getLocale, localeHref, locales, m } from '#lib/i18n/index.ts';
	import { getTrack } from '#lib/tracks/index.ts';

	let { children } = $props();

	const lang = $derived(getLocale(page.params.lang));
	const track = $derived(getTrack(page.params.track ?? '', lang));

	const sections = [
		{ route: '/[lang]/[track]/cheatsheet', path: '/cheatsheet', label: m['nav.cheatsheet'] },
		{ route: '/[lang]/[track]/qcm', path: '/qcm', label: m['nav.qcm'] },
		{ route: '/[lang]/[track]/drills', path: '/drills', label: m['nav.drills'] },
		{ route: '/[lang]/[track]/sandbox', path: '/sandbox', label: m['nav.sandbox'] }
	] as const;

	const isActive = (path: string) =>
		!!track && page.url.pathname.startsWith(`/${lang}/${track.slug}${path}`);

	// `hooks.server.ts` writes `<html lang>` at build time; this keeps it right
	// when the reader switches locale client-side, where no document is emitted.
	$effect(() => {
		document.documentElement.lang = lang;
	});

	const container = 'mx-auto w-full max-w-[60rem] px-[var(--pad)]';
	// The chooser is a landing page: wider than a reading column, but the prose
	// pages keep 60rem, which is what makes them readable.
	const pageWidth = $derived(page.route.id === '/[lang]' ? 'max-w-[72rem]' : 'max-w-[60rem]');
	const navLink =
		'rounded-full px-3 py-1.5 text-[0.92rem] font-semibold whitespace-nowrap text-fg-muted no-underline hover:bg-bg-sunk hover:text-fg aria-[current=page]:bg-accent aria-[current=page]:text-accent-fg';
	const chip =
		'inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line bg-bg-soft px-2.5 py-1 text-[0.82rem] font-semibold text-fg-muted no-underline hover:border-accent';
</script>

<svelte:head>
	{#each locales as alternate (alternate)}
		<link rel="alternate" hreflang={alternate} href={localeHref(alternate, page.url.pathname)} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={localeHref(defaultLocale, page.url.pathname)} />
</svelte:head>

<div class="flex min-h-dvh flex-col">
	<header
		class="sticky top-0 z-20 border-b border-line bg-(--bg-glass) py-[0.55rem] backdrop-blur-md"
	>
		<div class="{container} flex flex-wrap items-center gap-3">
			<a
				class="flex items-center gap-2 font-bold tracking-tight text-fg no-underline"
				href={resolve('/[lang]', { lang })}
			>
				<span
					class="grid size-[1.9rem] place-items-center rounded-lg bg-accent font-mono text-[0.95rem] text-accent-fg"
				>
					&#123;&#125;
				</span>
				Grasp Stack
			</a>
			{#if track}
				<a
					class={chip}
					href={resolve('/[lang]', { lang })}
					title={m['site.changeTrack']({}, { locale: lang })}
				>
					{track.label}
				</a>
			{/if}
			<div class="ml-auto flex scrollbar-none items-center gap-1 overflow-x-auto">
				{#if track}
					<nav class="flex gap-1">
						{#each sections as section (section.path)}
							<a
								href={resolve(section.route, { lang, track: track.slug })}
								aria-current={isActive(section.path) ? 'page' : undefined}
								class={navLink}
							>
								{section.label({}, { locale: lang })}
							</a>
						{/each}
					</nav>
					<span class="mx-1 w-px self-stretch bg-line" aria-hidden="true"></span>
				{/if}
				<nav class="flex gap-0.5" aria-label={m['site.changeLanguage']({}, { locale: lang })}>
					{#each locales as alternate (alternate)}
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the same page, another locale: not a route id -->
						<a
							href={localeHref(alternate, page.url.pathname)}
							hreflang={alternate}
							aria-current={alternate === lang ? 'page' : undefined}
							class="{navLink} uppercase"
						>
							{alternate}
						</a>
					{/each}
				</nav>
			</div>
		</div>
	</header>

	<!-- `overflow-x-clip` keeps a decorative glow from widening the document. -->
	<main class="flex-1 overflow-x-clip pt-[clamp(1.2rem,3vw,2.4rem)] pb-16">
		<div class="mx-auto w-full px-(--pad) {pageWidth}">
			{@render children()}
		</div>
	</main>

	<footer class="border-t border-line py-[1.1rem] text-[0.85rem] text-fg-muted">
		<div class={container}>
			{m['site.footer']({}, { locale: lang })}
			{#if track}
				{m['site.footerTrack']({ label: track.label, tagline: track.tagline }, { locale: lang })}
			{/if}
			{m['site.tagline']({}, { locale: lang })}
		</div>
	</footer>
</div>
