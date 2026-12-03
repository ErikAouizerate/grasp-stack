<script lang="ts">
	import { marked } from 'marked';

	/**
	 * Markdown of the fiches, rendered once at build time.
	 *
	 * `{@html}` is deliberate and safe *only* because the source is a markdown
	 * file from this repository: this component must never receive user input.
	 * The table pass copies the header labels onto each cell so the mobile CSS
	 * can stack a table as cards instead of scrolling it sideways.
	 */
	marked.setOptions({ gfm: true, breaks: false });

	let { source }: { source: string } = $props();

	function decorateTables(html: string): string {
		return html.replace(/<table>([\s\S]*?)<\/table>/g, (table: string, body: string) => {
			const headers = [...body.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(
				(match: RegExpMatchArray) => match[1].replace(/<[^>]+>/g, '').trim()
			);
			if (headers.length === 0) return table;

			const decorated = body.replace(/<tr>[\s\S]*?<\/tr>/g, (row: string) => {
				let column = 0;
				return row.replace(/<td([^>]*)>/g, (cell: string, attributes: string) => {
					const label = (headers[column++] ?? '').replace(/"/g, '&quot;');
					return `<td${attributes} data-label="${label}">`;
				});
			});

			return `<table>${decorated}</table>`;
		});
	}

	const html = $derived(decorateTables(marked.parse(source ?? '', { async: false })));
</script>

<!-- eslint-disable better-tailwindcss/no-unknown-classes -- `prose` is our own block in app.css, not a utility -->
<div class="prose">
	<!-- `prose` is our own block, defined in app.css (not a Tailwind utility). -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- repository markdown, never user input -->
	{@html html}
</div>
