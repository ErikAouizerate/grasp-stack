<script lang="ts">
	import { resolve } from '$app/paths';
	import { defaultLocale } from '#lib/i18n/index.ts';

	// A static host cannot serve a redirect, and the prerenderer writes no file
	// for a `redirect()`, so `/` is a real page: meta refresh for browsers, plus
	// a link for anything that does not follow it. `resolve` returns a relative
	// path without the trailing slash the static output relies on.
	const target = `${resolve('/[lang]', { lang: defaultLocale })}/`;
</script>

<svelte:head>
	<meta http-equiv="refresh" content="0;url={target}" />
	<link rel="canonical" href={target} />
	<title>Grasp Stack</title>
</svelte:head>

<p>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- already resolved above --><a
		href={target}
	>
		Grasp Stack
	</a>
</p>
