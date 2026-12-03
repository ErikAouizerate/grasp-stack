/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt` and `why` are prose: `answer`,
 * `solution`, `signature`, `decoys` and `examples` are code and are written once.
 *
 * A bash drill is a function: `signature` is its opening line (`count_lines() {`),
 * `answer` is the body, and `drillSource` closes the brace. Examples are command
 * lines calling the function; their stdout is compared to the expected text.
 */
import { defaultLocale, getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillCode, DrillSeed, Locale, Rng, Token } from '../../../types.ts';
import { shuffled } from '../../../random.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as bases from './bases.ts';
import * as boucles from './boucles.ts';
import * as erreurs from './erreurs.ts';
import * as fichiers from './fichiers.ts';
import * as fonctions from './fonctions.ts';
import * as pieges from './pieges.ts';
import * as pipes from './pipes.ts';
import * as tests from './tests.ts';
import * as texte from './texte.ts';
import * as variables from './variables.ts';

const banks: Record<string, { drills: DrillSeed[] }> = {
	bases,
	variables,
	tests,
	pipes,
	erreurs,
	boucles,
	texte,
	fichiers,
	fonctions,
	pieges
};

/** One drill, with its prose resolved for `locale`, and `theme`/`id` attached. */
const resolve = (slug: string, drill: DrillSeed, index: number, locale: Locale): Drill => ({
	...drill,
	title: localized(drill.title, locale),
	prompt: localized(drill.prompt, locale),
	why: localized(drill.why, locale),
	theme: slug,
	id: `${slug}-${index + 1}`
});

/** All drills for one locale. */
export function drillsFor(lang: unknown): Drill[] {
	const locale = getLocale(lang);
	return themeSlugs.flatMap((slug) =>
		(banks[slug]?.drills ?? []).map((drill, index) => resolve(slug, drill, index, locale))
	);
}

export function drillsByThemeFor(lang: unknown): Record<string, Drill[]> {
	const drills = drillsFor(lang);
	return Object.fromEntries(
		themeSlugs.map((slug) => [slug, drills.filter((drill) => drill.theme === slug)])
	);
}

/**
 * Render a token sequence as shell source.
 *
 * Shell words are separated by spaces; only a `;` hugs the word before it, and
 * only `(` hugs the word after it. Everything else — `|`, `&&`, `]]`, `do` — is
 * spaced, which is also how the reference solutions are written.
 */
const TIGHT_BEFORE = new Set([';', ';;']);
const TIGHT_AFTER = new Set(['(']);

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
		const tight = previous === '\n' || TIGHT_BEFORE.has(token) || TIGHT_AFTER.has(previous);
		out += (tight ? '' : ' ') + token;
	});
	return out;
}

/**
 * Normalise whitespace and punctuation spacing so a typed answer can differ
 * from the reference: `[ "$a" = b ]` and `["$a"=b]` are the same words.
 */
export function normalizeCode(text: string): string {
	return text
		.replace(/\s+/g, ' ')
		.replace(/\s*([;|&()])\s*/g, '$1')
		.replace(/\s*([=<>!])\s*/g, '$1')
		.trim();
}

export const drillSolution = (drill: DrillCode): string =>
	drill.solution ?? renderTokens(drill.answer);

/**
 * Every drill is runnable: the guest installs a real bash, so there is no
 * package-only theme to exclude here.
 */
export const runnableDrillsFor = (lang: unknown): Drill[] => drillsFor(lang);

/**
 * The whole snippet behind a drill: the body indented inside the function the
 * signature opens, the closing brace added on the last line.
 */
export function drillSource(drill: DrillCode): string {
	const solution = drillSolution(drill);
	if (!drill.signature) return solution;
	const body = solution
		.split('\n')
		.map((line) => (line ? `    ${line}` : line))
		.join('\n');
	return `${drill.signature}\n${body}\n}`;
}

/** What the sandbox puts in the editor when a drill is opened. */
export function drillStarter(drill: DrillCode, lang = defaultLocale): string {
	if (!drill.signature) return `${localized(starterComment, lang)}\n`;
	// `:` is the shell no-op: a syntactically valid body to replace.
	return `${drill.signature}\n    :\n}\n`;
}

/**
 * What an empty starter says: the comment marker belongs to the language, so it
 * lives here rather than in `messages/`, which is language-blind.
 */
const starterComment = {
	fr: '# Écris le corps de la fonction, puis teste.',
	en: '# Write the function body, then test.'
};

export const paletteFor = (drill: DrillCode, rng: Rng): Token[] =>
	shuffled(
		[...drill.answer, ...drill.decoys].map((token, index) => ({ token, key: `${index}-${token}` })),
		rng
	);
