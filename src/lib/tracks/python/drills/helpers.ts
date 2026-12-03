/**
 * Compact drill factory.
 *
 * A drill is written once for both locales. Only `title`, `prompt`, `hints` and
 * `why` are prose and carry a `{ fr, en }` pair; `signature`, `examples`,
 * `setup` and `solution` are code and stay identical everywhere.
 *
 * The factory rejects a half-translated entry at import time, so a missing
 * translation fails the build instead of rendering `undefined`.
 */
import type { DrillSeed, Localized } from '../../../types.ts';
import { assertBilingual, assertLocalized } from '../localized.ts';

/** Hints per drill: one orientation, then the tool. Revealed one at a time. */
export const HINTS = 2;

const label = (value: Localized) => (typeof value === 'string' ? value : value.fr);

/**
 * @param level      facile / moyen / difficile
 * @param title      short name, not a sentence
 * @param signature  first line shown as context (may be empty)
 * @param examples   [input, output]
 * @param setup      imports and values the answer reads but never writes
 * @param solution   the reference answer: the body when a signature is given
 * @param hints      two nudges, in order: the strategy, then the tool
 */
export function d(seed: DrillSeed): DrillSeed {
	const where = `drill "${label(seed.title).slice(0, 40)}"`;
	// A title may be a name shared by both locales (`Palindrome`); the prompt,
	// the hints and the why are sentences.
	assertLocalized(seed.title, `${where} (title)`);
	assertBilingual(seed.prompt, `${where} (prompt)`);
	assertBilingual(seed.why, `${where} (why)`);
	if (seed.hints.length !== HINTS) {
		throw new Error(`${where}: ${seed.hints.length} hints, ${HINTS} expected`);
	}
	seed.hints.forEach((hint, index) => assertBilingual(hint, `${where} (hint ${index + 1})`));
	return seed;
}
