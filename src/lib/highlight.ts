/**
 * The one highlight.js instance: core plus the grammars our tracks use.
 *
 * The grammars are registered at module scope because the pages are
 * prerendered: a lazy import would only highlight after hydration. A grammar
 * is ~4 kB gzipped, so they are imported whole rather than lazily fetched.
 */
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import go from 'highlight.js/lib/languages/go';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('go', go);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('python', python);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('typescript', typescript);

/** highlight.js emits HTML: the fallback has to escape just as carefully. */
const escapeHtml = (text: string): string =>
	text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * Highlighted HTML for `text`, escaped as-is when the grammar is not
 * registered: a track without a grammar still gets readable code.
 */
export function highlightCode(text: string, language: string): string {
	if (!hljs.getLanguage(language)) return escapeHtml(text);
	return hljs.highlight(text, { language, ignoreIllegals: true }).value;
}
