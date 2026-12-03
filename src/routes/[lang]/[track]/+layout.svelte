<script lang="ts">
	import { page } from '$app/state';
	import RuntimeWindow from '#lib/components/RuntimeWindow.svelte';
	import { getLocale } from '#lib/i18n/index.ts';
	import { ensureRuntime } from '#lib/runtime/state.svelte.ts';
	import { requireTrack } from '#lib/tracks/index.ts';

	let { children } = $props();

	const lang = $derived(getLocale(page.params.lang));
	const track = $derived(requireTrack(page.params.track ?? '', lang));

	// Entering a track starts its interpreter download, so the sandbox is ready
	// by the time the user reaches it. Delayed a little: hydration and the first
	// paint matter more than the first megabytes, and the window reports the rest.
	$effect(() => {
		const runtime = track.runtime;
		const timer = setTimeout(() => void ensureRuntime(runtime), 400);
		return () => clearTimeout(timer);
	});
</script>

<!-- Every page reads its data from the current locale and track at creation
     time, so a switch must rebuild the tree instead of reusing it. -->
{#key `${page.params.lang}/${page.params.track}`}
	{@render children()}
{/key}

<RuntimeWindow runtime={track.runtime} />
