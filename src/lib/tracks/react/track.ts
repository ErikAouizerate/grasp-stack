/**
 * The React track: the library, on top of the `node` platform.
 *
 * A track owns its themes, its cheatsheet pages, its questions, its drills and
 * its runtime. Nothing outside this folder knows it is React.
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

export const slug = 'react';
export const label = 'React';
/** Language-neutral: these are names, not prose. */
export const tagline = 'Render, state, effects, reconciliation';

/**
 * The interpreter the sandbox boots. The guest and the `nodejs` packages are the
 * `javascript` track's; what this track adds is React, React DOM and a real DOM
 * (jsdom), served as one pinned tarball (`runner/npm.json`) because npm is not
 * an apk.
 */
export const runtime: TrackRuntime = {
	id: 'react',
	label: 'Node.js 24 + React 19',
	/** First-visit download, for the copy shown before the manifest lands. */
	bytes: 41_900_000,
	load: async () => (await import('./runner/kernel.ts')).default
};

export const blurb: Record<Locale, string> = {
	fr: 'La bibliothèque telle qu’elle se comporte : ce qui re-rend, ce qui est mémoïsé, ce qui survit au remontage.',
	en: 'The library as it behaves: what re-renders, what is memoised, what survives a remount.'
};

/** The grammar the sandbox editor highlights, and what it holds before a keystroke. */
export const editorLanguage = 'javascript';
export const sandboxStarter = [
	'function Counter() {',
	'\tconst [count, setCount] = useState(0);',
	'\treturn h("button", { onClick: () => setCount((n) => n + 1) }, "clicks: " + count);',
	'}',
	'',
	'const view = await mount(h(Counter));',
	'console.log(view.html());',
	'await view.click("button");',
	'console.log(view.text());',
	''
].join('\n');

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
