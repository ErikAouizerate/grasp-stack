/**
 * The drill bank: one module per theme, holding both locales, plus the helpers
 * the pages lean on. Only `title`, `prompt`, `hints` and `why` are prose:
 * `setup`, `signature`, `solution` and `examples` are code and are written once.
 *
 * An Express drill is a function that registers what an app needs:
 * `signature` is its opening line (`export function users(app) {`), `solution`
 * is the body, and `drillSource` closes the brace. An example calls `request`
 * with that function, which builds the app, sends one in-process request and
 * returns `{ status, headers, text }`.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Drill, DrillSeed, Locale } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as body from './body.ts';
import * as errors from './errors.ts';
import * as middleware from './middleware.ts';
import * as request from './request.ts';
import * as response from './response.ts';
import * as routers from './routers.ts';
import * as routing from './routing.ts';
import * as staticFiles from './static.ts';
import * as testing from './testing.ts';
import * as traps from './traps.ts';

const banks: Record<string, { drills: DrillSeed[] }> = {
	body: body,
	errors: errors,
	middleware: middleware,
	request: request,
	response: response,
	routers: routers,
	routing: routing,
	static: staticFiles,
	testing: testing,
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
