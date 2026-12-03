/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 */
import { defaultLocale, getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillCode, DrillSeed, Locale } from '../../../types.ts';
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

/** Spaces one nesting level adds: what the editor inserts, what the body gets. */
export const drillIndent = 4;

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
 * The whole snippet behind a drill: what the answer needs and never shows (the
 * imports and the values it reads), the signature that opens the declaration,
 * then the body indented inside it. It is what the sandbox runs and what the
 * "solution" panel shows, so both spellings come from one place.
 */
export function drillSource(drill: DrillCode): string {
	const setup = (drill.setup ?? []).join('\n');
	// No signature: the reader writes the whole declaration, indentation included.
	if (!drill.signature) return [setup, drill.solution].filter(Boolean).join('\n');
	const body = drill.solution
		.split('\n')
		.map((line) => (line ? `${' '.repeat(drillIndent)}${line}` : line))
		.join('\n');
	return [setup, drill.signature, body].filter(Boolean).join('\n');
}

/** What the sandbox puts in the editor when a drill is opened. */
export function drillStarter(drill: DrillCode, lang = defaultLocale): string {
	const head = [...(drill.setup ?? []), drill.signature].filter(Boolean).join('\n');
	if (!head) return `${localized(starterComment, lang)}\n`;
	return `${head}\n${' '.repeat(drillIndent)}pass\n`;
}

/**
 * What an empty starter says: the comment marker and its wording belong to the
 * language, so they live here rather than in `messages/`, which is language-blind.
 */
const starterComment = {
	fr: '# Écris la déclaration complète, puis teste.',
	en: '# Write the full declaration, then test.'
};
