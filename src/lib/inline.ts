import type { InlineSegment } from './types.ts';

/**
 * Split a text into plain and code segments, so prompts like "Que vaut `4 / 2` ?"
 * render inline code without pulling in a markdown parser.
 *
 * A fenced block (```js … ```) is one code segment with its line breaks kept and
 * its language tag dropped: a fiche carries code as blocks, and a prompt that
 * quotes one has to show it as it is written. Inline spans still split on
 * single backticks.
 */
export function inlineSegments(text: string): InlineSegment[] {
	const segments: InlineSegment[] = [];
	const fence = /```[^\n]*\n([\s\S]*?)```/g;
	let last = 0;
	for (const match of text.matchAll(fence)) {
		if (match.index > last) segments.push(...spans(text.slice(last, match.index)));
		segments.push({ code: true, text: match[1].replace(/\n$/, '') });
		last = match.index + match[0].length;
	}
	if (last < text.length) segments.push(...spans(text.slice(last)));
	return segments.filter((part) => part.text !== '');
}

/** The single-backtick spans of a run of prose. */
function spans(text: string): InlineSegment[] {
	return text.split('`').map((part, index) => ({ code: index % 2 === 1, text: part }));
}
