/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillSeed, Locale } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as bases from './bases.ts';
import * as chaines from './chaines.ts';
import * as classes from './classes.ts';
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
	classes,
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

/** What wraps an answer into a runnable script, re-exported by name for the track. */
export { drillIndent, drillSource, drillStarter } from './helpers.ts';
