<script lang="ts">
	import { iconPaths } from '#lib/tracks/icons.ts';

	/**
	 * The mark of a technology, inline and monochrome: it takes the colour of the
	 * card, which is what keeps the grid readable in both schemes.
	 *
	 * A slug without an icon renders nothing rather than a placeholder letter.
	 */
	let { slug, class: className = 'size-5' }: { slug: string; class?: string } = $props();

	const path = $derived(iconPaths[slug]);
</script>

{#if path}
	<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" class={className}>
		<path d={path} />
	</svg>
{/if}
