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
import * as arrays from './arrays.ts';
import * as asyncModules from './async.ts';
import * as classes from './classes.ts';
import * as functions from './functions.ts';
import * as modules from './modules.ts';
import * as objects from './objects.ts';
import * as strings from './strings.ts';
import * as thisBinding from './this-binding.ts';
import * as traps from './traps.ts';
import * as values from './values.ts';

const banks: Record<string, { drills: DrillSeed[] }> = {
	values,
	strings,
	arrays,
	objects,
	functions,
	'this-binding': thisBinding,
	classes,
	'async': asyncModules,
	modules,
	traps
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

/** Tokens glued to the token on their left: `f(x)`, `a.b`, `x,`, `x;`. */
const GLUED_LEFT = /^[),;\]]|^\.[A-Za-z_$]/;
/** Tokens after which a space would break the code: `f(`, `a.b`, `[`. */
const GLUED_RIGHT = /[([.]$/;
/** Prefix operators that stay glued to their operand: `!done`. */
const PREFIX = new Set(['!', '~']);
/** Keywords whose parenthesis keeps its space: `catch (e)`, `if (x)`. */
const KEYWORDS = new Set(['catch', 'for', 'function', 'if', 'return', 'switch', 'typeof', 'while']);

/** Render a token sequence as JavaScript source, with sensible spacing. */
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
			GLUED_LEFT.test(token) ||
			GLUED_RIGHT.test(previous) ||
			PREFIX.has(previous) ||
			// A call: `map(`, `Number(`. A keyword parenthesis keeps its space.
			(token.startsWith('(') && /[\w$)\]]$/.test(previous) && !KEYWORDS.has(previous));
		out += (tight ? '' : ' ') + token;
	});
	return out;
}

/** Normalise whitespace and operator spacing so keyboard answers can differ. */
export function normalizeCode(text: string): string {
	return text
		.replace(/\s+/g, ' ')
		.replace(/\s*([)\]},;:.])\s*/g, '$1')
		.replace(/\s*([([{])\s*/g, '$1')
		.replace(/\s*([=<>!&|^+\-*/%?])\s*/g, '$1')
		.trim();
}

export const drillSolution = (drill: DrillCode): string =>
	drill.solution ?? renderTokens(drill.answer);

/** Every drill runs in the sandbox: Node is the language's own runtime. */
export const runnableDrillsFor = (lang: unknown): Drill[] => drillsFor(lang);

/**
 * The whole snippet behind a drill: the signature is a function header ending
 * with `{`, and the solution is the body. The closing brace is the helper's,
 * so a drill never spends a token on punctuation that is not the exercise.
 */
export function drillSource(drill: DrillCode): string {
	const solution = drillSolution(drill);
	if (!drill.signature) return solution;
	const body = solution
		.split('\n')
		.map((line) => (line ? `  ${line}` : line))
		.join('\n');
	return `${drill.signature}\n${body}\n}`;
}

const starterComment = {
	fr: '// Écris la déclaration complète, puis teste.',
	en: '// Write the full declaration, then test.'
};

/** What the sandbox puts in the editor when a drill is opened. */
export function drillStarter(drill: DrillCode, lang = defaultLocale): string {
	if (!drill.signature) return `${localized(starterComment, lang)}\n`;
	return `${drill.signature}\n\n}`;
}

export const paletteFor = (drill: DrillCode, rng: Rng): Token[] =>
	shuffled(
		[...drill.answer, ...drill.decoys].map((token, index) => ({ token, key: `${index}-${token}` })),
		rng
	);
