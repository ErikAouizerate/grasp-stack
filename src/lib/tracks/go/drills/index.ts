/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 *
 * A Go drill is a function: `signature` is its opening line
 * (`func Sum(xs []int) int {`), `solution` is the body, and `drillSource` closes
 * the brace. Go has no `eval`, so an example is a statement the harness compiles
 * into the same program: `fmt.Println(Sum([]int{1, 2}))`, and its expected value
 * is what the statement prints.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillSeed, Locale } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as concurrency from './concurrency.ts';
import * as defer from './defer.ts';
import * as errors from './errors.ts';
import * as interfaces from './interfaces.ts';
import * as maps from './maps.ts';
import * as slices from './slices.ts';
import * as strings from './strings.ts';
import * as structs from './structs.ts';
import * as traps from './traps.ts';
import * as types from './types.ts';

const banks: Record<string, { drills: DrillSeed[] }> = {
	types,
	strings,
	slices,
	maps,
	structs,
	interfaces,
	errors,
	defer,
	concurrency,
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

/** What wraps an answer into a runnable program, re-exported by name for the track. */
export { drillIndent, drillSource, drillStarter } from './helpers.ts';
