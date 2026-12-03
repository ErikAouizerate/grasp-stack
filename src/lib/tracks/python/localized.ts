/**
 * One bilingual value, resolved for a locale.
 *
 * The content of a track is written once: the code (tokens, options that are
 * code, solutions) is a plain value, and the prose is a `{ fr, en }` object. A
 * string passes through, so an option shared by both locales — `'True'`, `'42'`
 * — stays written once.
 *
 * There is no fallback: a missing locale is a bug, and everything that carries
 * prose validates it at import time — `q()`, `d()` and `themes.ts`.
 */
import { getLocale, locales } from '../../i18n/index.ts';
import type { Localized } from '../../types.ts';

export function localized(value: Localized, lang: unknown): string {
	if (typeof value === 'string') return value;
	return value[getLocale(lang)];
}

/**
 * Reject a bilingual value that is missing a locale, or empty in one of them.
 * Called by the `q()` and `d()` factories, so a half-translated entry cannot be
 * imported at all — neither by the build nor by `npm run check`.
 */
export function assertLocalized(value: Localized | undefined, where: string): void {
	if (typeof value === 'string') {
		if (!value) throw new Error(`${where}: empty string`);
		return;
	}
	for (const locale of locales) {
		const text = value?.[locale];
		if (typeof text !== 'string' || !text) {
			throw new Error(`${where}: missing "${locale}" translation`);
		}
	}
}

/**
 * Prose that is always translated: `prompt` and `why` are sentences, so a plain
 * string would be served verbatim to the other locale. `localized()` passes a
 * string through by design (an option that is code has no translation to carry),
 * which is why the factories ask for the stronger shape here.
 */
export function assertBilingual(value: Localized | undefined, where: string): void {
	if (typeof value === 'string') {
		throw new Error(`${where}: prose must be a { fr, en } pair, not a plain string`);
	}
	assertLocalized(value, where);
}
