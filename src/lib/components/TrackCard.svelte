<script lang="ts">
	import TrackIcon from './TrackIcon.svelte';

	/**
	 * One technology card.
	 *
	 * `soon` is the badge of an announced track, and its presence is what makes
	 * the card inert: no link, no runtime, no counts, a dashed border. A shipped
	 * card gets `href`, the runtime label and its counts.
	 */
	let {
		slug,
		label,
		blurb,
		href = '',
		runtime = '',
		counts = '',
		soon = ''
	}: {
		slug: string;
		label: string;
		blurb: string;
		href?: string;
		runtime?: string;
		counts?: string;
		soon?: string;
	} = $props();

	const classes = $derived(
		[
			'relative flex gap-3.5 rounded-(--radius) border p-4 text-inherit no-underline',
			soon ? 'border-dashed border-line bg-bg-soft/50' : 'border-line bg-bg-soft',
			href
				? 'group transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent'
				: ''
		].join(' ')
	);
</script>

<svelte:element this={href ? 'a' : 'div'} class={classes} href={href || undefined}>
	{#if href}
		<span
			aria-hidden="true"
			class="absolute inset-x-4 -top-px h-px bg-linear-to-r from-transparent via-accent to-transparent opacity-0 transition-opacity group-hover:opacity-100"
		></span>
	{/if}

	<div
		class="grid size-10 shrink-0 place-items-center rounded-lg {soon
			? 'bg-bg text-fg-muted'
			: 'bg-accent-soft text-accent'}"
	>
		<TrackIcon {slug} class="size-6" />
	</div>

	<div class="flex min-w-0 flex-col gap-1.5">
		<div class="flex items-center gap-2">
			<h3 class="m-0 shrink-0 text-[1.05rem] font-bold">{label}</h3>
			{#if soon}
				<span
					class="rounded-md border border-line px-1.5 py-0.5 font-mono text-[0.66rem] font-bold tracking-[0.08em] text-fg-muted uppercase"
				>
					{soon}
				</span>
			{:else if runtime}
				<span
					class="rounded-md bg-accent-soft px-1.5 py-0.5 font-mono text-[0.68rem] font-bold text-accent"
				>
					{runtime}
				</span>
			{/if}
			{#if href}
				<span
					aria-hidden="true"
					class="ml-auto text-fg-muted transition-transform group-hover:translate-x-0.5"
				>
					→
				</span>
			{/if}
		</div>
		<p class="m-0 text-[0.85rem] leading-relaxed text-fg-muted">{blurb}</p>
		{#if counts}
			<p class="m-0 font-mono text-[0.76rem] text-fg-muted">{counts}</p>
		{/if}
	</div>
</svelte:element>
