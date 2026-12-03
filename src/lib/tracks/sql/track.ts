/**
 * The SQL track: one language, with everything it needs to be rendered, in one
 * locale.
 *
 * A track owns its themes, its cheatsheet pages, its questions, its drills and
 * its runtime. Nothing outside this folder knows it is SQL.
 *
 * `buildTrack(lang)` is memoised: pages call it from their `<script>`, and a
 * stable object keeps derived state from rebuilding on every navigation.
 */
import { defaultLocale, getLocale } from '../../i18n/index.ts';
import type { Locale, Rng, Track } from '../../types.ts';
import type { TrackRuntime } from '../../runtime/types.ts';
import * as drillBank from './drills/index.ts';
import * as generators from './generators/index.ts';
import * as questionBank from './questions/index.ts';
import { localized } from './localized.ts';
import { themesFor } from './themes.ts';

export const slug = 'sql';
export const label = 'SQL';
/** Language-neutral: these are names, not prose. */
export const tagline = 'SELECT, JOIN, NULL';

/**
 * The engine the sandbox boots. `load()` is a dynamic import: the runner and
 * the assets it downloads are only touched when the user enters the track.
 */
/** The grammar the sandbox editor highlights, and what it holds before a keystroke. */
export const editorLanguage = 'sql';
export const sandboxStarter = 'select 1;\n';

export const runtime: TrackRuntime = {
	id: 'sql',
	label: 'SQLite 3',
	/** First-visit download, for the copy shown before the manifest lands. */
	bytes: 11_000_000,
	load: async () => (await import('./runner/kernel.ts')).default
};

export const blurb: Record<Locale, string> = {
	fr: "SELECT, jointures, agrégats, fenêtres : lire une requête à voix haute avant qu'elle ne coûte une nuit de production.",
	en: 'SELECT, joins, aggregates, windows: read a query out loud before it costs a night of production.'
};

const cache = new Map<Locale, Track>();

export function buildTrack(lang: unknown = defaultLocale): Track {
	const locale = getLocale(lang);
	const cached = cache.get(locale);
	if (cached) return cached;

	const themes = themesFor(locale);
	const track: Track = {
		slug,
		label,
		tagline,
		runtime,
		editorLanguage,
		sandboxStarter,
		lang: locale,
		blurb: localized(blurb, locale),
		themes,
		themeMap: Object.fromEntries(themes.map((theme) => [theme.slug, theme])),
		themeLabel: (themeSlug) => themes.find((theme) => theme.slug === themeSlug)?.title ?? themeSlug,
		// questions, byTheme, levelRank
		questions: questionBank.questionsFor(locale),
		byTheme: questionBank.byThemeFor(locale),
		levelRank: questionBank.levelRank,
		// drills, drillsByTheme, runnableDrills
		drills: drillBank.drillsFor(locale),
		drillsByTheme: drillBank.drillsByThemeFor(locale),
		runnableDrills: drillBank.runnableDrillsFor(locale),
		// Pure helpers, plus `drillStarter` bound to the locale it was built for.
		normalizeCode: drillBank.normalizeCode,
		renderTokens: drillBank.renderTokens,
		drillSolution: drillBank.drillSolution,
		drillSource: drillBank.drillSource,
		drillStarter: (drill) => drillBank.drillStarter(drill, locale),
		paletteFor: drillBank.paletteFor,
		// generateQuestions, shuffleOptions
		generateQuestions: (theme: string, count: number, rng: Rng) =>
			generators.generateQuestions(theme, count, rng, locale),
		shuffleOptions: generators.shuffleOptions
	};

	cache.set(locale, track);
	return track;
}
