/**
 * The Go track: one language, with everything it needs to be rendered, in one
 * locale.
 *
 * A track owns its themes, its cheatsheet pages, its questions, its drills and
 * its runtime. Nothing outside this folder knows it is Go.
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

export const slug = 'go';
export const label = 'Go';
/** Language-neutral: these are names, not prose. */
export const tagline = 'slices, interfaces, errors, channels';

/**
 * The interpreter the sandbox boots. `load()` is a dynamic import: the runner
 * and the assets it downloads are only touched when the user enters the track.
 */
export const runtime: TrackRuntime = {
	id: 'go',
	label: 'Go 1.26',
	/** First-visit download, for the copy shown before the manifest lands. */
	bytes: 136_000_000,
	load: async () => (await import('./runner/kernel.ts')).default
};

export const blurb: Record<Locale, string> = {
	fr: 'Slices, interfaces, erreurs, goroutines : le langage tel qu’il compile et s’exécute, sans framework.',
	en: 'Slices, interfaces, errors, goroutines: the language as it compiles and runs, without a framework.'
};

/** The grammar the sandbox editor highlights, and what it holds before a keystroke. */
export const editorLanguage = 'go';
export const sandboxStarter = `package main

import "fmt"

func main() {
	xs := []int{3, 1, 10}
	fmt.Println(len(xs), cap(xs))
}
`;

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
		// drills, drillsByTheme, drillIndent
		drills: drillBank.drillsFor(locale),
		drillsByTheme: drillBank.drillsByThemeFor(locale),
		drillIndent: drillBank.drillIndent,
		// Pure helpers, plus `drillStarter` bound to the locale it was built for.
		drillSource: drillBank.drillSource,
		drillStarter: (drill) => drillBank.drillStarter(drill, locale),
		// generateQuestions, shuffleOptions
		generateQuestions: (theme: string, count: number, rng: Rng) =>
			generators.generateQuestions(theme, count, rng, locale),
		shuffleOptions: generators.shuffleOptions
	};

	cache.set(locale, track);
	return track;
}
