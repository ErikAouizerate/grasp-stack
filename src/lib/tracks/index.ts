/**
 * Track registry: every language the site teaches.
 *
 * Adding a language is a folder plus one entry in `builders`. Each track
 * exposes the same shape (slug, label, themes, questions, drills, helpers) for
 * every locale, so the routes under `/[lang]/[track]/` never special-case a
 * language nor a translation.
 */
import { defaultLocale, getLocale, locales } from '../i18n/index.ts';
import type { Track } from '../types.ts';
import { buildTrack as buildBashTrack } from './bash/track.ts';
import { buildTrack as buildDjangoTrack } from './django/track.ts';
import { buildTrack as buildExpressTrack } from './express/track.ts';
import { buildTrack as buildGoTrack } from './go/track.ts';
import { buildTrack as buildJavascriptTrack } from './javascript/track.ts';
import { buildTrack as buildNodeTrack } from './node/track.ts';
import { buildTrack as buildPythonTrack } from './python/track.ts';
import { buildTrack as buildReactTrack } from './react/track.ts';
import { buildTrack as buildSqlTrack } from './sql/track.ts';
import { buildTrack as buildTypescriptTrack } from './typescript/track.ts';

const builders: Record<string, (lang?: unknown) => Track> = {
	python: buildPythonTrack,
	react: buildReactTrack,
	sql: buildSqlTrack,
	bash: buildBashTrack,
	javascript: buildJavascriptTrack,
	node: buildNodeTrack,
	go: buildGoTrack,
	express: buildExpressTrack,
	typescript: buildTypescriptTrack,
	django: buildDjangoTrack
};

export const trackSlugs: string[] = Object.keys(builders);

/** The track object the pages consume, for one locale (memoised by the track). */
export const getTrack = (slug: string, lang: unknown = defaultLocale): Track | undefined =>
	builders[slug]?.(getLocale(lang));

/**
 * The track a page renders. The `+layout.ts` above every track page has already
 * answered 404 for an unknown one, so a page asks for a track it will get.
 */
export const requireTrack = (slug: string, lang: unknown = defaultLocale): Track => {
	const track = getTrack(slug, lang);
	if (!track) throw new Error(`unknown track: ${slug}`);
	return track;
};

/** Every track, for one locale: the chooser on the home page. */
export const tracksFor = (lang: unknown): Track[] =>
	trackSlugs.flatMap((slug) => getTrack(slug, lang) ?? []);

/**
 * Every `{ lang, track }` pair: what `entries` must return on a page that sits
 * under both dynamic parameters, or the prerenderer never sees the page.
 */
export const trackEntries = (): { lang: string; track: string }[] =>
	locales.flatMap((lang) => trackSlugs.map((track) => ({ lang, track })));
