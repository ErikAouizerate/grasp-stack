<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Level } from '#lib/types.ts';

	/** Small uppercase tag. Passing a known `level` colours it; otherwise it stays neutral. */
	let {
		level = '',
		class: className = '',
		children
	}: { level?: Level | ''; class?: string; children: Snippet } = $props();

	const tones: Record<string, string> = {
		facile: 'bg-ok-soft text-ok',
		moyen: 'bg-warn-soft text-warn',
		difficile: 'bg-danger-soft text-danger'
	};

	const tone = $derived(tones[level] ?? 'bg-bg-sunk text-fg-muted');
</script>

<span
	class="inline-block rounded-md px-1.5 py-0.5 text-[0.72rem] font-bold tracking-[0.04em] uppercase {tone} {className}"
>
	{@render children()}
</span>
