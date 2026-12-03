/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 *
 * A SQL drill is a script: `signature` declares the tables and their rows,
 * `solution` is the query, and `examples` are `[setup, expected]` pairs — the
 * SQL appended after the declaration for that case, and the rows the query
 * must return (`|`-separated, as `sqlite3` prints them), or `error: …` when the
 * query must fail, or `-- <note>` when the expected result is a remark.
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
