import type { Handle } from '@sveltejs/kit/hooks';
import { getLocale } from '#lib/i18n/index.ts';

/**
 * Write the locale into `<html lang>` at build time.
 *
 * Every page is prerendered, so the attribute has to be right in the HTML that
 * ships: a screen reader that announces English text as French is a bug, and so
 * is a search engine reading the wrong language. The `[lang]` route parameter
 * is the only source of truth, and this hook sees it before the page is written.
 */
export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) =>
			html.replace('%lang%', getLocale(event.url.pathname.split('/')[1]))
	});
