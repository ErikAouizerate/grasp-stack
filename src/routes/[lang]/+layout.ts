import { error } from '@sveltejs/kit';
import { getLocale, isLocale, m } from '#lib/i18n/index.ts';

/** Unknown locale: 404 instead of quietly rendering the default one. */
export function load({ params }) {
	if (!isLocale(params.lang)) error(404, m['error.lang']({}, { locale: getLocale(params.lang) }));
}
