import type { InlineSegment } from './types.ts';

/**
 * Split a text on backticks into plain and code segments, so prompts like
 * "Que vaut `4 / 2` ?" render inline code without pulling in a markdown parser.
 */
export function inlineSegments(text: string): InlineSegment[] {
	return text
		.split('`')
		.map((part, index): InlineSegment => ({ code: index % 2 === 1, text: part }))
		.filter((part) => part.text !== '');
}
