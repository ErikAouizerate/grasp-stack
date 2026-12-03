import { error } from '@sveltejs/kit';
import { getLocale, m } from '#lib/i18n/index.ts';
import { getTrack } from '#lib/tracks/index.ts';

/** Unknown language: 404 instead of a page rendering undefined data. */
export function load({ params }) {
	if (!getTrack(params.track, params.lang))
		error(404, m['error.track']({}, { locale: getLocale(params.lang) }));
}
