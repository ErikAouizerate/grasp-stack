/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 *
 * A JavaScript drill is a function: `signature` is its opening line
 * (`function lastItem(xs) {`), `solution` is the body, and `drillSource` closes
 * the brace.
 */
import { defaultLocale, getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillCode, DrillSeed, Locale } from '../../../types.ts';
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
	async: asyncModules,
	modules,
	traps
};

/** Spaces one nesting level adds: what the editor inserts, what the body gets. */
export const drillIndent = 2;

/** One drill, with its prose resolved for `locale`, and `theme`/`id` attached. */
const resolve = (slug: string, drill: DrillSeed, index: number, locale: Locale): Drill => ({
	...drill,
	title: localized(drill.title, locale),
	prompt: localized(drill.prompt, locale),
	hints: drill.hints.map((hint) => localized(hint, locale)),
	why: localized(drill.why, locale),
	setup: drill.setup ?? [],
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
 * The whole snippet behind a drill: what the answer needs and never shows, the
 * signature that opens the function (it ends with `{`), the body indented
 * inside it, and the closing brace.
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

const starterComment = {
	fr: '// Écris la déclaration complète, puis teste.',
	en: '// Write the full declaration, then test.'
};

/** What the sandbox puts in the editor when a drill is opened. */
export function drillStarter(drill: DrillCode, lang = defaultLocale): string {
	const head = [...(drill.setup ?? []), drill.signature].filter(Boolean).join('\n');
	if (!head) return `${localized(starterComment, lang)}\n`;
	return `${head}\n\n}`;
}
