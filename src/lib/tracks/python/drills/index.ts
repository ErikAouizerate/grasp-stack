/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt` and `why` are prose: `answer`,
 * `solution`, `signature`, `decoys` and `examples` are code and are written once.
 */
import { defaultLocale, getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillCode, DrillSeed, Locale, Rng, Token } from '../../../types.ts';
import { shuffled } from '../../../random.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as bases from './bases.ts';
import * as chaines from './chaines.ts';
import * as collections from './collections.ts';
import * as dictsSets from './dicts-sets.ts';
import * as fichiers from './fichiers.ts';
import * as fonctions from './fonctions.ts';
import * as iteration from './iteration.ts';
import * as listes from './listes.ts';
import * as numpy from './numpy.ts';
import * as pandas from './pandas.ts';
import * as pieges from './pieges.ts';
import * as stdlib from './stdlib.ts';

const banks: Record<string, { drills: DrillSeed[] }> = {
	bases,
	chaines,
	listes,
	'dicts-sets': dictsSets,
	collections,
	iteration,
	fonctions,
	fichiers,
	stdlib,
	numpy,
	pandas,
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

/** Render a token sequence as Python source, with sensible spacing. */
const TIGHT_BEFORE = /^[)\]},:.]/;
const OPENERS = /^[([{]/;
const KEYWORDS = new Set([
	'return',
	'in',
	'if',
	'else',
	'elif',
	'for',
	'while',
	'and',
	'or',
	'not',
	'is',
	'lambda',
	'yield',
	'from',
	'import',
	'with',
	'as',
	'except',
	'raise',
	'del',
	'assert'
]);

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
		// A token may carry the indentation of its line (`    g[k].append(v)`): the
		// keyword test must look at the word, not at its leading spaces.
		const tight =
			previous === '\n' ||
			TIGHT_BEFORE.test(token) ||
			/[([{.]$/.test(previous) ||
			(OPENERS.test(token) && /[\w)\]}]$/.test(previous) && !KEYWORDS.has(previous.trim()));
		out += (tight ? '' : ' ') + token;
	});
	return out;
}

/** Normalise whitespace and operator spacing so keyboard answers can differ. */
export function normalizeCode(text: string): string {
	return text
		.replace(/\s+/g, ' ')
		.replace(/\s*([)\]},:.])\s*/g, '$1')
		.replace(/\s*([([{])\s*/g, '$1')
		.replace(/\s*([=<>!&|^+\-*/%])\s*/g, '$1')
		.trim();
}

export const drillSolution = (drill: DrillCode): string =>
	drill.solution ?? renderTokens(drill.answer);

/** Themes whose drills need numpy or pandas: the sandbox has the standard library only. */
export const PACKAGE_THEMES = new Set(['numpy', 'pandas']);

export const runnableDrillsFor = (lang: unknown): Drill[] =>
	drillsFor(lang).filter((drill) => !PACKAGE_THEMES.has(drill.theme));

/**
 * The whole snippet behind a drill: its solution is the body when a signature
 * is given, and the full declaration otherwise.
 */
export function drillSource(drill: DrillCode): string {
	const solution = drillSolution(drill);
	if (!drill.signature) return solution;
	const body = solution
		.split('\n')
		.map((line) => (line ? `    ${line}` : line))
		.join('\n');
	return `${drill.signature}\n${body}`;
}

/** What the sandbox puts in the editor when a drill is opened. */
export function drillStarter(drill: DrillCode, lang = defaultLocale): string {
	if (!drill.signature) return `${localized(starterComment, lang)}\n`;
	return `${drill.signature}\n    pass\n`;
}

/**
 * What an empty starter says: the comment marker and its wording belong to the
 * language, so they live here rather than in `messages/`, which is language-blind.
 */
const starterComment = {
	fr: '# Écris la déclaration complète, puis teste.',
	en: '# Write the full declaration, then test.'
};

export const paletteFor = (drill: DrillCode, rng: Rng): Token[] =>
	shuffled(
		[...drill.answer, ...drill.decoys].map((token, index) => ({ token, key: `${index}-${token}` })),
		rng
	);
