<script lang="ts">
	import { inlineSegments } from '#lib/inline.ts';

	/**
	 * Prose with `backtick` spans rendered as `<code>`.
	 *
	 * One component, because four pages show prompts and ledes the same way and
	 * each was repeating the same `{#each}`.
	 */
	let { text }: { text: string } = $props();

	const segments = $derived(inlineSegments(text));
</script>

{#each segments as segment, index (index)}
	{#if segment.code}<code>{segment.text}</code>{:else}{segment.text}{/if}
{/each}
