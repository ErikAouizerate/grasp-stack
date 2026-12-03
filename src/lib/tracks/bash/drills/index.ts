/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 *
 * A bash drill is a function: `signature` is its opening line (`count_lines() {`),
 * `solution` is the body, and `drillSource` closes the brace. Examples are
 * command lines calling the function; their stdout is compared to the expected
 * text.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillSeed, Locale } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as bases from './bases.ts';
import * as boucles from './boucles.ts';
import * as erreurs from './erreurs.ts';
import * as fichiers from './fichiers.ts';
import * as fonctions from './fonctions.ts';
import * as pieges from './pieges.ts';
import * as pipes from './pipes.ts';
import * as tests from './tests.ts';
import * as texte from './texte.ts';
import * as variables from './variables.ts';

const banks: Record<string, { drills: DrillSeed[] }> = {
	bases,
	variables,
	tests,
	pipes,
	erreurs,
	boucles,
	texte,
	fichiers,
	fonctions,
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
