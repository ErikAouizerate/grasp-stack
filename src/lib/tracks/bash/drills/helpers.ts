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
import { defaultLocale } from '../../../i18n/index.ts';
import type { DrillCode, DrillSeed, Localized } from '../../../types.ts';
import { assertBilingual, assertLocalized, localized } from '../localized.ts';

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

/** Spaces one nesting level adds: what the editor inserts, what the body gets. */
export const drillIndent = 4;

/**
 * The whole snippet behind a drill: what the answer needs and never shows, the
 * line that opens the function, the body indented inside it, and the closing
 * brace.
 */
export function drillSource(drill: DrillCode): string {
	const setup = (drill.setup ?? []).join('\n');
	// No signature: the reader writes the whole declaration, indentation included.
	if (!drill.signature) return [setup, drill.solution].filter(Boolean).join('\n');
	const body = drill.solution
		.split('\n')
		.map((line) => (line ? `${' '.repeat(drillIndent)}${line}` : line))
		.join('\n');
	return [setup, drill.signature, body].filter(Boolean).join('\n') + '\n}';
}

/**
 * What an empty starter says: the comment marker belongs to the language, so it
 * lives here rather than in `messages/`, which is language-blind.
 */
const starterComment = {
	fr: '# Écris le corps de la fonction, puis teste.',
	en: '# Write the function body, then test.'
};

/** What the sandbox puts in the editor when a drill is opened. */
export function drillStarter(drill: DrillCode, lang = defaultLocale): string {
	const head = [...(drill.setup ?? []), drill.signature].filter(Boolean).join('\n');
	if (!head) return `${localized(starterComment, lang)}\n`;
	// `:` is the shell no-op: a syntactically valid body to replace.
	return `${head}\n${' '.repeat(drillIndent)}:\n}\n`;
}
