import { locales } from '#lib/i18n/index.ts';

/** `entries` must name every dynamic param: the prerenderer only knows `lang`. */
export const entries = () => locales.map((lang) => ({ lang }));
