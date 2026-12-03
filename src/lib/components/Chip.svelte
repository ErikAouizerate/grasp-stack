<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	/** Filter chip: `pressed` maps to `aria-pressed`, styled by the attribute. */
	let {
		pressed = false,
		class: className = '',
		children,
		...rest
	}: { pressed?: boolean; class?: string; children: Snippet } & HTMLButtonAttributes = $props();

	const base =
		'inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.82rem] font-semibold';
	const tone = $derived(
		pressed
			? 'border-accent bg-accent-soft text-fg'
			: 'border-line bg-bg-soft text-fg-muted hover:border-accent'
	);
</script>

<button type="button" class="{base} {tone} {className}" aria-pressed={pressed} {...rest}>
	{@render children()}
</button>
