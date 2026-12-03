/**
 * Compact drill factory.
 *
 * A drill is written once for both locales. Only `title`, `prompt` and `why` are
 * prose and can be a `{ fr, en }` pair; `signature`, `examples`, `answer`,
 * `decoys` and `solution` are code and stay identical everywhere.
 *
 * The factory rejects a half-translated entry at import time, so a missing
 * translation fails the build instead of rendering `undefined`.
 */
import type { DrillSeed, Example, Level, Localized } from '../../../types.ts';
import { assertBilingual, assertLocalized } from '../localized.ts';

const label = (value: Localized) => (typeof value === 'string' ? value : value.fr);

/**
 * @param level      facile / moyen / difficile
 * @param signature  first line shown as context (may be empty)
 * @param examples   [input, output]
 * @param answer     canonical token sequence; `'\n'` is a line break
 * @param decoys     plausible wrong tokens
 * @param solution   pretty-printed reference (defaults to the tokens)
 */
export function d(
	level: Level,
	title: Localized,
	signature: string,
	prompt: Localized,
	examples: Example[],
	answer: string[],
	decoys: string[],
	why: Localized,
	solution?: string
): DrillSeed {
	const where = `drill "${label(title).slice(0, 40)}"`;
	// A title may be a name shared by both locales (`Palindrome`); the prompt
	// and the why are sentences.
	assertLocalized(title, `${where} (title)`);
	assertBilingual(prompt, `${where} (prompt)`);
	assertBilingual(why, `${where} (why)`);
	return { level, title, signature, prompt, examples, answer, decoys, why, solution };
}
