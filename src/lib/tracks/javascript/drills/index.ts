/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 *
 * A JavaScript drill is a function: `signature` is its opening line
 * (`function lastItem(xs) {`), `solution` is the body, and `drillSource` closes
 * the brace.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillSeed, Locale } from '../../../types.ts';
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
