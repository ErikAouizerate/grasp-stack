/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 *
 * A React drill is a component (or a custom hook plus the component that probes
 * it): `signature` is its opening line (`export function Counter() {`),
 * `solution` is the body, and `drillSource` closes the brace. An example mounts
 * the component into a real DOM with `mount(h(Counter))`, then reads, clicks or
 * types — the verdict is what the page prints.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillSeed, Locale } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as concurrency from './concurrency.ts';
import * as context from './context.ts';
import * as effects from './effects.ts';
import * as hooks from './hooks.ts';
import * as lists from './lists.ts';
import * as memo from './memo.ts';
import * as refs from './refs.ts';
import * as rendering from './rendering.ts';
import * as state from './state.ts';
import * as traps from './traps.ts';

const banks: Record<string, { drills: DrillSeed[] }> = {
	rendering: rendering,
	hooks: hooks,
	effects: effects,
	state: state,
	lists: lists,
	context: context,
	memo: memo,
	refs: refs,
	concurrency: concurrency,
	traps: traps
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
