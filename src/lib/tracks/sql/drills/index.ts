/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt` and `why` are prose: `answer`,
 * `solution`, `signature`, `decoys` and `examples` are code and are written once.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillSeed, Locale } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as agregats from './agregats.ts';
import * as bases from './bases.ts';
import * as chainesDates from './chaines-dates.ts';
import * as fenetres from './fenetres.ts';
import * as jointures from './jointures.ts';
import * as modifications from './modifications.ts';
import * as pieges from './pieges.ts';
import * as schema from './schema.ts';
import * as sousRequetes from './sous-requetes.ts';
import * as tri from './tri.ts';

/**
 * The theme modules. One import and one entry per theme, in `themeSlugs` order:
 * the slug is the key, the file name and the cheatsheet name, all the same
 * string.
 */
const banks: Record<string, { drills: DrillSeed[] }> = {
	bases,
	tri,
	agregats,
	jointures,
	'sous-requetes': sousRequetes,
	modifications,
	schema,
	'chaines-dates': chainesDates,
	fenetres,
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
 * Every drill is runnable in this track: the sandbox runs the engine itself,
 * and a drill needs nothing but the tables its signature declares.
 */
export const runnableDrillsFor = (lang: unknown): Drill[] => drillsFor(lang);

/** The token and source helpers, re-exported so the track has one seam. */
export {
	drillSolution,
	drillSource,
	drillStarter,
	normalizeCode,
	paletteFor,
	renderTokens
} from './helpers.ts';
