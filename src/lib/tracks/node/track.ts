/**
 * The Node.js track: the platform, not the language. What `javascript` covers
 * as syntax, this track covers as a runtime — how a module graph is loaded, in
 * which order callbacks run, and what the standard library does with bytes,
 * files, streams and processes.
 *
 * A track owns its themes, its cheatsheet pages, its questions, its drills and
 * its runtime. Nothing outside this folder knows it is Node.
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

export const slug = 'node';
export const label = 'Node.js';
/** Language-neutral: these are names, not prose. */
export const tagline = 'Modules, event loop, streams, processes';

/**
 * The interpreter the sandbox boots. Same Alpine image and same Node packages
 * as the `javascript` track, so a reader who visited it downloads nothing more;
 * what differs is what runs inside: drills here are ES modules with real
 * timers, streams and filesystem, not expressions in a bare context.
 */
export const runtime: TrackRuntime = {
	id: 'node',
	label: 'Node.js 24',
	/** First-visit download, for the copy shown before the manifest lands. */
	bytes: 35_800_000,
	load: async () => (await import('./runner/kernel.ts')).default
};

export const blurb: Record<Locale, string> = {
	fr: 'La plateforme telle qu’elle se comporte : modules, ordre des callbacks, flux, fichiers, processus.',
	en: 'The platform as it behaves: modules, callback order, streams, files, processes.'
};

/** The grammar the sandbox editor highlights, and what it holds before a keystroke. */
export const editorLanguage = 'javascript';
export const sandboxStarter = [
	"import { readdir } from 'node:fs/promises';",
	'',
	"const entries = await readdir('.', { withFileTypes: true });",
	'console.log(entries.map((entry) => entry.name).sort());',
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
