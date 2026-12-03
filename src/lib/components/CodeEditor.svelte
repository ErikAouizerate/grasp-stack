<script lang="ts">
	import { tick } from 'svelte';
	import hljs from 'highlight.js/lib/core';
	import bash from 'highlight.js/lib/languages/bash';
	import javascript from 'highlight.js/lib/languages/javascript';
	import python from 'highlight.js/lib/languages/python';
	import sql from 'highlight.js/lib/languages/sql';

	// One grammar per track, registered once per module: `registerLanguage`
	// mutates a global registry, and this component is prerendered, so the
	// grammar has to be there synchronously (a lazy import would highlight on
	// hydration only). A grammar is ~4 kB gzipped.
	hljs.registerLanguage('bash', bash);
	hljs.registerLanguage('javascript', javascript);
	hljs.registerLanguage('python', python);
	hljs.registerLanguage('sql', sql);

	let {
		value = $bindable(''),
		language,
		label = 'Code'
	}: { value?: string; language: string; label?: string } = $props();

	let area = $state<HTMLTextAreaElement | null>(null);
	let pre = $state<HTMLPreElement | null>(null);
	let gutter = $state<HTMLDivElement | null>(null);

	/** A track whose grammar is not registered still gets a plain editor. */
	const grammar = $derived(hljs.getLanguage(language) ? language : null);

	// A textarea shows the empty line after a trailing newline, a <pre> does
	// not: paint one extra character so both have the same height, and the
	// line numbers stay aligned.
	const painted = $derived(value === '' ? ' ' : value + (value.endsWith('\n') ? ' ' : ''));
	/** highlight.js output is HTML: the fallback has to escape as carefully. */
	const escapeHtml = (text: string): string =>
		text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

	const html = $derived(
		grammar
			? hljs.highlight(painted, { language: grammar, ignoreIllegals: true }).value
			: escapeHtml(painted)
	);
	const lines = $derived(value.split('\n').length);
	const numbers = $derived(Array.from({ length: lines }, (_, index) => index + 1));
	// Tall enough for the code, clamped so a pasted file does not push the
	// results off screen. One row is 1.333rem (see the frame below).
	const rows = $derived(Math.min(Math.max(lines + 2, 7), 26));

	/**
	 * The overlay and the textarea must be laid out identically, otherwise the
	 * highlighted text drifts from what is actually typed: same padding, same
	 * font size, same line height (1.333rem), same tab width.
	 */
	const overlay =
		'absolute inset-0 m-0 overflow-hidden border-0 bg-transparent p-3 pl-[0.7rem] text-[0.86rem] leading-[1.333rem] whitespace-pre tab-4';

	function sync() {
		if (!area || !pre || !gutter) return;
		pre.scrollTop = area.scrollTop;
		pre.scrollLeft = area.scrollLeft;
		gutter.scrollTop = area.scrollTop;
	}

	/** Tab indents instead of leaving the editor. */
	async function indent(event: KeyboardEvent & { currentTarget: HTMLTextAreaElement }) {
		if (event.key !== 'Tab') return;
		event.preventDefault();
		const start = event.currentTarget.selectionStart;
		const end = event.currentTarget.selectionEnd;
		value = `${value.slice(0, start)}    ${value.slice(end)}`;
		await tick();
		event.currentTarget.selectionStart = event.currentTarget.selectionEnd = start + 4;
	}
</script>

<!--
	Both disables are file-level on purpose: an HTML comment placed inside a
	`pre` creates a text node boundary, and `white-space: pre` renders the
	newline and the indentation that follow it — the highlighted code would start
	one line down and four tabs right of the caret.
-->
<!-- eslint-disable svelte/no-at-html-tags, better-tailwindcss/no-unknown-classes -- highlight.js output, and its own `hljs` classes -->
<div
	class="flex overflow-hidden rounded-[10px] border border-line bg-code-bg font-mono text-[0.86rem] text-code-fg focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-accent"
	style="height: calc({rows} * 1.333rem + 1.6rem)"
>
	<div
		class="flex-none overflow-hidden border-r border-white/10 bg-white/3 py-3 pr-[0.55rem] pl-[0.7rem] text-right leading-[1.333rem] text-[#6b7385] tabular-nums select-none"
		bind:this={gutter}
		aria-hidden="true"
	>
		{#each numbers as number (number)}
			<span class="block">{number}</span>
		{/each}
	</div>
	<div class="relative min-w-0 flex-1">
		<!-- The `>` and `<` sit on their own lines so no whitespace lands inside:
		     `pre` renders it, and the text would drift from the textarea. -->
		<pre class="{overlay} pointer-events-none" bind:this={pre} aria-hidden="true"><code class="hljs"
				>{@html html}</code
			></pre>
		<textarea
			class="{overlay} resize-none overflow-auto tab-4 text-transparent caret-code-fg outline-none [-webkit-text-fill-color:transparent]"
			bind:this={area}
			bind:value
			spellcheck="false"
			autocapitalize="off"
			autocorrect="off"
			wrap="off"
			aria-label={label}
			onkeydown={indent}
			onscroll={sync}></textarea>
	</div>
</div>

<style>
	/* A visible scrollbar on the textarea shrinks its inner height while the
	   <pre> keeps the full one, which shifts the highlighted text. Scrolling is
	   synced to the overlay anyway, so the bar has nothing to show. */
	textarea {
		scrollbar-width: none;
	}
	textarea::-webkit-scrollbar {
		display: none;
	}

	/* highlight.js token colours on the dark code background: not expressible
	   as utilities without a wall of arbitrary selectors. */
	:global(.hljs-comment) {
		color: #7f8799;
		font-style: italic;
	}
	:global(.hljs-keyword) {
		color: #ff7b72;
	}
	:global(.hljs-string) {
		color: #a5d6ff;
	}
	:global(.hljs-number),
	:global(.hljs-literal) {
		color: #79c0ff;
	}
	:global(.hljs-built_in),
	:global(.hljs-title.class_) {
		color: #ffa657;
	}
	:global(.hljs-title),
	:global(.hljs-meta) {
		color: #d2a8ff;
	}
	:global(.hljs-variable) {
		color: #ffa657;
	}
</style>
