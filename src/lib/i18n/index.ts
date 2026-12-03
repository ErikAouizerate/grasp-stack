/**
 * The i18n seam: one import for every page.
 *
 * The locales are declared in `project.inlang/settings.json`; Paraglide compiles
 * `messages/{fr,en}.json` into typed message functions under `src/lib/paraglide/`
 * (generated, git-ignored). `m['some.key'](params, { locale })` renders a string;
 * a key missing from the two dictionaries breaks the build instead of falling
 * back silently.
 *
 * Every page is prerendered under `/<locale>/...`, so the locale is a route
 * parameter, never a guess: pages pass it explicitly to `m` and to the helpers
 * below.
 */
import {
	baseLocale,
	isLocale as paraglideIsLocale,
	locales as paraglideLocales
} from '../paraglide/runtime.js';
import { m } from '../paraglide/messages.js';
import type { RuntimeFailureCode } from '../runtime/types.ts';
import type { Level, Locale } from '../types.ts';

export { m };

export const locales = paraglideLocales;
export const defaultLocale: Locale = baseLocale;

export const isLocale = (lang: unknown): lang is Locale => paraglideIsLocale(lang);

/** Unknown or missing locale (the `/` redirect page) resolves to the default one. */
export const getLocale = (lang: unknown): Locale => (isLocale(lang) ? lang : defaultLocale);

/**
 * The same page in another locale: `localeHref('en', '/fr/python/drills/')` →
 * `/en/python/drills/`. Used by the header switcher and the hreflang links, so
 * switching language never loses the current page.
 */
export function localeHref(lang: Locale, pathname = '/'): string {
	const rest = pathname.replace(/^\/(?:fr|en)(?=\/|$)/, '');
	return `/${lang}${rest.startsWith('/') ? rest : `/${rest}`}`;
}

/** The level chips of the QCM and the drills, one message function each. */
const levelLabels = {
	tous: m['level.tous'],
	facile: m['level.facile'],
	moyen: m['level.moyen'],
	difficile: m['level.difficile']
};

export const levelLabel = (locale: Locale | string, level: Level | 'tous'): string =>
	levelLabels[level]({}, { locale: getLocale(locale) });

/**
 * A runtime failure, in the reader's language. The interpreter reports a code,
 * never a sentence: a sentence would only exist in one language.
 */
const runtimeFailures = {
	unsupported: m['runtime.failure.unsupported'],
	network: m['runtime.failure.network'],
	timeout: m['runtime.failure.timeout'],
	install: m['runtime.failure.install'],
	protocol: m['runtime.failure.protocol'],
	unknown: m['runtime.failure.unknown']
};

export const runtimeFailureLabel = (locale: Locale | string, code: RuntimeFailureCode): string =>
	runtimeFailures[code]({}, { locale: getLocale(locale) });
