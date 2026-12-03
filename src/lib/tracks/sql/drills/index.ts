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
import { defaultLocale, getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillCode, DrillSeed, Locale } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import { DATA_MARKER } from '../runner/marker.ts';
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

/** A query is one statement: nesting never adds indentation to it. */
export const drillIndent = 0;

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
 * The whole script behind a drill: the declared tables, the marker that says
 * where the data ends, then the query. It is what the sandbox runs, what
 * "show the solution" puts in the editor, and where an example's `setup` is
 * injected (see `runner/marker.ts`).
 */
export function drillSource(drill: DrillCode): string {
	const head = [...(drill.setup ?? []), drill.signature].filter(Boolean).join('\n');
	return head ? `${head}\n${DATA_MARKER}\n${drill.solution}` : drill.solution;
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
	const head = [...(drill.setup ?? []), drill.signature].filter(Boolean).join('\n');
	return head ? `${head}\n${DATA_MARKER}\n${comment}\n` : `${comment}\n`;
}
