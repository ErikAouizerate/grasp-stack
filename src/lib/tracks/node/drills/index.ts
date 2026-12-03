/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 *
 * A Node drill is a function of an ES module: `signature` is its opening line
 * (`export function pathOf(url) {`), `solution` is the body, and `drillSource`
 * closes the brace. Examples are expressions, awaited before grading, so a
 * drill can return a promise.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillSeed, Locale } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as asyncPatterns from './async-patterns.ts';
import * as errors from './errors.ts';
import * as eventLoop from './event-loop.ts';
import * as filesystem from './filesystem.ts';
import * as modules from './modules.ts';
import * as paths from './paths.ts';
import * as processTheme from './process.ts';
import * as streams from './streams.ts';
import * as traps from './traps.ts';
import * as buffers from './buffers.ts';

const banks: Record<string, { drills: DrillSeed[] }> = {
	'async-patterns': asyncPatterns,
	errors: errors,
	'event-loop': eventLoop,
	filesystem: filesystem,
	modules: modules,
	paths: paths,
	process: processTheme,
	streams: streams,
	traps: traps,
	buffers: buffers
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
