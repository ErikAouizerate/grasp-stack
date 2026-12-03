/**
 * The TypeScript track: one language, with everything it needs to be rendered,
 * in one locale.
 *
 * A track owns its themes, its cheatsheet pages, its questions, its drills and
 * its runtime. Nothing outside this folder knows it is TypeScript.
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

export const slug = 'typescript';
export const label = 'TypeScript';
/** Language-neutral: these are names, not prose. */
export const tagline = 'Erasure, narrowing, generics, strict mode';

/**
 * The interpreter the sandbox boots. The guest is the same Alpine image and the
 * same Node packages as the `javascript` track: what differs is what runs
 * inside it — Node 24 erases the types instead of refusing them.
 */
export const runtime: TrackRuntime = {
	id: 'typescript',
	label: 'Node.js 24 (TypeScript)',
	/** First-visit download, for the copy shown before the manifest lands. */
	bytes: 36_000_000,
	load: async () => (await import('./runner/kernel.ts')).default
};

export const blurb: Record<Locale, string> = {
	fr: "Le typage statique tel qu'il se comporte : ce qui est effacé, ce qui est vérifié, et ce qui casse à l'exécution.",
	en: 'Static typing as it behaves: what is erased, what is checked, and what breaks at runtime.'
};

/** The grammar the sandbox editor highlights, and what it holds before a keystroke. */
export const editorLanguage = 'typescript';
export const sandboxStarter = [
	'type User = { name: string; age?: number };',
	"const users: User[] = [{ name: 'ada' }, { name: 'linus', age: 54 }];",
	'console.log(users.map((user) => user.age ?? 0));',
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
