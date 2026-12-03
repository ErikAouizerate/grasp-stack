/**
 * The Express track: the framework, on top of the `node` platform.
 *
 * A track owns its themes, its cheatsheet pages, its questions, its drills and
 * its runtime. Nothing outside this folder knows it is Express.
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

export const slug = 'express';
export const label = 'Express';
/** Language-neutral: these are names, not prose. */
export const tagline = 'Middleware, routing, error handling';

/**
 * The interpreter the sandbox boots. The guest and the `nodejs` packages are the
 * `javascript` track's; what this track adds is the Express tree, served as one
 * pinned tarball (`runner/npm.json`) because npm is not an apk.
 */
export const runtime: TrackRuntime = {
	id: 'express',
	label: 'Node.js 24 + Express 5',
	/** First-visit download, for the copy shown before the manifest lands. */
	bytes: 36_400_000,
	load: async () => (await import('./runner/kernel.ts')).default
};

export const blurb: Record<Locale, string> = {
	fr: 'Le framework tel qu’il se comporte : la pile de middleware, l’ordre, les erreurs et les réponses.',
	en: 'The framework as it behaves: the middleware stack, its order, errors and responses.'
};

/** The grammar the sandbox editor highlights, and what it holds before a keystroke. */
export const editorLanguage = 'javascript';
export const sandboxStarter = [
	"import express from 'express';",
	'',
	'const app = express();',
	"app.get('/users/:id', (req, res) => res.json({ id: req.params.id }));",
	'',
	'// No port in this sandbox: read what the app would answer.',
	'for (const layer of app.router.stack) {',
	'\tif (layer.route) console.log(Object.keys(layer.route.methods), layer.route.path);',
	'}',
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
