/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 *
 * A TypeScript drill is a function: `signature` is its opening line
 * (`function lastItem<T>(xs: T[]): T | undefined {`), `solution` is the body,
 * and `drillSource` closes the brace. What the harness executes is the erased
 * JavaScript, so a drill is always valid TypeScript and the verdict is always
 * something the runtime can print.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillSeed, Locale } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as classes from './classes.ts';
import * as enums from './enums.ts';
import * as erasure from './erasure.ts';
import * as functions from './functions.ts';
import * as generics from './generics.ts';
import * as inference from './inference.ts';
import * as modules from './modules.ts';
import * as narrowing from './narrowing.ts';
import * as objects from './objects.ts';
import * as traps from './traps.ts';

const banks: Record<string, { drills: DrillSeed[] }> = {
	erasure,
	inference,
	narrowing,
	generics,
	objects,
	classes,
	functions,
	enums,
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
