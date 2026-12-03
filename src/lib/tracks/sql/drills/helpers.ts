/**
 * The drill helpers the pages and the sandbox lean on, for SQL.
 *
 * A drill is a script: `signature` declares the tables and their rows, the
 * token answer is the query, and `examples` are `[setup, expected]` pairs — the
 * SQL appended after the declaration for that case, and the rows the query
 * must return (`|`-separated, as `sqlite3` prints them), or `error: …` when the
 * query must fail, or `-- <note>` when the expected result is a remark rather
 * than rows.
 *
 * Tokens are SQL source: the spacing rules below are the ones that make a
 * rebuilt query readable, and `pnpm run check` verifies that they render the
 * reference solution exactly.
 */
import { defaultLocale } from '../../../i18n/index.ts';
import { shuffled } from '../../../random.ts';
import type { DrillCode, DrillSeed, Example, Level, Localized, Rng, Token } from '../../../types.ts';
import { localized, assertBilingual, assertLocalized } from '../localized.ts';
import { DATA_MARKER } from '../runner/marker.ts';

const label = (value: Localized) => (typeof value === 'string' ? value : value.fr);

/**
 * Compact drill factory.
 *
 * A drill is written once for both locales. Only `title`, `prompt` and `why` are
 * prose and can be a `{ fr, en }` pair; `signature`, `examples`, `answer`,
 * `decoys` and `solution` are code and stay identical everywhere.
 *
 * The factory rejects a half-translated entry at import time, so a missing
 * translation fails the build instead of rendering `undefined`.
 *
 * @param level      facile / moyen / difficile
 * @param title      short name, not a sentence
 * @param signature  the SQL that declares the tables and their rows
 * @param prompt     what the query must return
 * @param examples   [setup, expected]: SQL that puts the declared tables in the
 *                   state this case is about, and the rows `sqlite3` must
 *                   print (`|`-separated, `NULL` for NULL), or `error: …`, or
 *                   `-- <note>` for a manual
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

/** No space before these, whatever precedes them. */
const TIGHT_BEFORE = /^[,;.)\]]/;
const OPENERS = /^\(/;
/**
 * Words after which `(` opens a group, not a call: `IN (1, 2)` spaces, but
 * `COUNT(*)` does not. A name that is not in this list is treated as a function.
 */
const KEYWORDS = new Set([
	'ALL',
	'AND',
	'AS',
	'ASC',
	'BETWEEN',
	'BY',
	'CASE',
	'DESC',
	'DISTINCT',
	'ELSE',
	'END',
	'EXISTS',
	'FROM',
	'GLOB',
	'GROUP',
	'HAVING',
	'IN',
	'INSERT',
	'INTO',
	'IS',
	'JOIN',
	'LIKE',
	'LIMIT',
	'NOT',
	'NULL',
	'OFFSET',
	'ON',
	'OR',
	'ORDER',
	'OVER',
	'PARTITION',
	'RANGE',
	'ROWS',
	'SELECT',
	'SET',
	'THEN',
	'UNION',
	'UPDATE',
	'USING',
	'VALUES',
	'WHEN',
	'WHERE',
	'WITH'
]);

/** Render a token sequence as SQL, with sensible spacing. */
export function renderTokens(tokens: string[]): string {
	let out = '';
	tokens.forEach((token, index) => {
		if (token === '\n') {
			out += '\n';
			return;
		}
		if (index === 0) {
			out = token;
			return;
		}
		const previous = tokens[index - 1];
		const tight =
			previous === '\n' ||
			TIGHT_BEFORE.test(token) ||
			/[([.]$/.test(previous) ||
			(OPENERS.test(token) && /[\w)\]}]$/.test(previous) && !KEYWORDS.has(previous));
		out += (tight ? '' : ' ') + token;
	});
	return out;
}

/** Normalise whitespace and punctuation spacing so two spellings compare equal. */
export function normalizeCode(text: string): string {
	return text
		.replace(/\s+/g, ' ')
		.replace(/\s+([),;.])/g, '$1')
		.replace(/([([.])\s+/g, '$1')
		.replace(/\s*([=<>!|+*/%-])\s*/g, '$1')
		.trim();
}

export const drillSolution = (drill: DrillCode): string =>
	drill.solution ?? renderTokens(drill.answer);

/**
 * The whole script behind a drill: the declared tables, the marker that says
 * where the data ends, then the query. It is what the sandbox runs, what
 * "show the solution" puts in the editor, and where an example's `setup` is
 * injected (see `runner/marker.ts`).
 */
export function drillSource(drill: DrillCode): string {
	const solution = drillSolution(drill);
	return drill.signature ? `${drill.signature}\n${DATA_MARKER}\n${solution}` : solution;
}

/**
 * What an empty starter says: the comment marker and its wording belong to the
 * language, so they live here rather than in `messages/`, which is language-blind.
 */
const starterComment = {
	fr: '-- Écris la requête, puis teste.',
	en: '-- Write the query, then test.'
};

/** What the sandbox puts in the editor when a drill is opened. */
export function drillStarter(drill: DrillCode, lang = defaultLocale): string {
	const comment = localized(starterComment, lang);
	return drill.signature
		? `${drill.signature}\n${DATA_MARKER}\n${comment}\n`
		: `${comment}\n`;
}

export const paletteFor = (drill: DrillCode, rng: Rng): Token[] =>
	shuffled(
		[...drill.answer, ...drill.decoys].map((token, index) => ({ token, key: `${index}-${token}` })),
		rng
	);
