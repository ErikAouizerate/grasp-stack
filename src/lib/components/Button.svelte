<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	/**
	 * The one shared control: a <button>, or an <a> when `href` is given.
	 * Variants and sizes live here so page markup stays readable.
	 *
	 * A disabled link loses its `href` (and gains `aria-disabled`): an anchor has
	 * no native disabled state, and leaving it clickable would be a lie.
	 */
	let {
		href = '',
		variant = 'default',
		size = 'md',
		type = 'button',
		disabled = false,
		class: className = '',
		children,
		...rest
	}: {
		href?: string;
		variant?: keyof typeof variants;
		size?: keyof typeof sizes;
		class?: string;
		children: Snippet;
	} & HTMLButtonAttributes = $props();

	const base =
		'inline-flex cursor-pointer items-center justify-center gap-2 font-semibold no-underline transition-colors active:translate-y-px disabled:opacity-45 disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:cursor-not-allowed';

	const variants = {
		default: 'border border-line bg-bg-soft text-fg hover:border-accent',
		primary: 'border border-accent bg-accent text-accent-fg',
		ghost: 'border border-transparent bg-transparent text-fg hover:border-line'
	};

	const sizes = {
		md: 'min-h-11 rounded-[10px] px-4 py-2.5 text-[0.95rem]',
		sm: 'min-h-9 rounded-lg px-3 py-1.5 text-[0.85rem]'
	};

	const classes = $derived(`${base} ${variants[variant]} ${sizes[size]} ${className}`);

	// The caller owns the route and resolves it (`resolve()`); this component
	// cannot know a route id from a plain string.
	const anchor = $derived(rest as HTMLAnchorAttributes);
</script>

{#if href}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the caller passes an already resolved URL -->
	<a
		class={classes}
		href={disabled ? undefined : href}
		aria-disabled={disabled || undefined}
		role={disabled ? 'link' : undefined}
		{...anchor}
	>
		{@render children()}
	</a>
{:else}
	<button class={classes} {type} {disabled} {...rest}>
		{@render children()}
	</button>
{/if}
