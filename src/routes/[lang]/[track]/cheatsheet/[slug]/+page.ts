import { error } from '@sveltejs/kit';
import { getLocale, locales, m } from '#lib/i18n/index.ts';
import type { Locale } from '#lib/types.ts';
import { getTrack, trackSlugs } from '#lib/tracks/index.ts';

const files = import.meta.glob('/src/lib/tracks/*/cheatsheet/*/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

/** Every theme page, for every locale and every track. */
export const entries = () =>
	trackSlugs.flatMap((track) =>
		locales.flatMap((lang) =>
			(getTrack(track, lang)?.themes ?? []).map(({ slug }) => ({ lang, track, slug }))
		)
	);

/**
 * The fiche for the current locale, or the French one while a translation is
 * missing: an absent file is reported at build time instead of rendering an
 * empty page.
 */
function read(track: string, slug: string, lang: Locale): string | undefined {
	const path = `/src/lib/tracks/${track}/cheatsheet/${lang}/${slug}.md`;
	const fallback = `/src/lib/tracks/${track}/cheatsheet/fr/${slug}.md`;
	if (files[path]) return files[path];
	if (lang !== 'fr') {
		console.warn(`[grasp-stack] missing translation: ${path}, serving fr instead`);
		return files[fallback];
	}
	return undefined;
}

export function load({ params }) {
	const lang = getLocale(params.lang);
	const track = getTrack(params.track, lang);
	const theme = track?.themeMap[params.slug];
	if (!theme) error(404, m['error.theme']({}, { locale: lang }));

	const themes = track.themes;
	const index = themes.findIndex((item) => item.slug === params.slug);
	const raw = read(track.slug, params.slug, lang) ?? '';
	return {
		theme,
		// The page already renders the theme title as an <h1>.
		content: raw.replace(/^# .*\r?\n/, ''),
		prev: themes[index - 1] ?? null,
		next: themes[index + 1] ?? null
	};
}
