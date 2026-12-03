/**
 * Single source of truth for the themes shared by the cheatsheet, the QCM and
 * the drills. `slug` is the folder name of the markdown file and the
 * QCM/drill theme key, so it never changes with the locale.
 *
 * Titles and blurbs are per-locale: a page asks `themesFor(lang)` and gets back
 * the flat shape it renders. `ThemeSeed` requires both locales, and there is no
 * fallback: a missing translation is a type error, not an empty heading.
 *
 * The order is the reading order: how code is loaded first, then the order in
 * which it runs, then the parts of the platform a reader meets in a service,
 * and the surprises of the platform last.
 */
import type { Theme, ThemeSeed } from '../../types.ts';
import { assertLocalized, localized } from './localized.ts';

export const themes: ThemeSeed[] = [
	{
		slug: 'modules',
		title: { fr: 'Modules', en: 'Modules' },
		blurb: {
			fr: 'ESM contre CommonJS, champ `type`, `require` absent, `import.meta`, exports vivants, `createRequire`.',
			en: 'ESM versus CommonJS, the `type` field, missing `require`, `import.meta`, live bindings, `createRequire`.'
		}
	},
	{
		slug: 'event-loop',
		title: { fr: 'Boucle d’événements', en: 'Event loop' },
		blurb: {
			fr: 'Phases, `process.nextTick`, microtâches, `setImmediate` contre `setTimeout(0)`, ce qui bloque tout.',
			en: 'Phases, `process.nextTick`, microtasks, `setImmediate` versus `setTimeout(0)`, what blocks everything.'
		}
	},
	{
		slug: 'async-patterns',
		title: { fr: 'Promesses et async', en: 'Promises and async' },
		blurb: {
			fr: '`await` qui rend la main, `all` contre `allSettled`, rejets non gérés, `AbortSignal`, séquentiel contre parallèle.',
			en: '`await` that yields, `all` versus `allSettled`, unhandled rejections, `AbortSignal`, sequential versus parallel.'
		}
	},
	{
		slug: 'errors',
		title: { fr: 'Erreurs', en: 'Errors' },
		blurb: {
			fr: '`Error` et `cause`, erreurs maison, `try`/`catch` autour d’un `await`, codes `ERR_*`, pile d’appels.',
			en: '`Error` and `cause`, custom errors, `try`/`catch` around an `await`, `ERR_*` codes, stack traces.'
		}
	},
	{
		slug: 'streams',
		title: { fr: 'Flux', en: 'Streams' },
		blurb: {
			fr: '`Readable`/`Writable`, contre-pression, `pipeline`, itération asynchrone, `objectMode`.',
			en: '`Readable`/`Writable`, backpressure, `pipeline`, async iteration, `objectMode`.'
		}
	},
	{
		slug: 'filesystem',
		title: { fr: 'Système de fichiers', en: 'Filesystem' },
		blurb: {
			fr: '`fs` contre `fs/promises`, encodages, `withFileTypes`, écriture atomique, `JSON.parse` d’un fichier.',
			en: '`fs` versus `fs/promises`, encodings, `withFileTypes`, atomic writes, `JSON.parse` of a file.'
		}
	},
	{
		slug: 'paths',
		title: { fr: 'Chemins et URL', en: 'Paths and URLs' },
		blurb: {
			fr: '`join` contre `resolve`, `dirname`, `import.meta.dirname`, `URL` contre `path`, fichiers `file://`.',
			en: '`join` versus `resolve`, `dirname`, `import.meta.dirname`, `URL` versus `path`, `file://` names.'
		}
	},
	{
		slug: 'process',
		title: { fr: 'Processus', en: 'Process' },
		blurb: {
			fr: '`argv`, `env`, `exitCode` contre `exit`, `cwd`, `stdin`, signaux, sortie qui se perd.',
			en: '`argv`, `env`, `exitCode` versus `exit`, `cwd`, `stdin`, signals, output that gets lost.'
		}
	},
	{
		slug: 'buffers',
		title: { fr: 'Buffers', en: 'Buffers' },
		blurb: {
			fr: 'Octets contre texte, `Buffer.from` contre `alloc`, encodages, `subarray`, `TextDecoder`.',
			en: 'Bytes versus text, `Buffer.from` versus `alloc`, encodings, `subarray`, `TextDecoder`.'
		}
	},
	{
		slug: 'traps',
		title: { fr: 'Pièges', en: 'Traps' },
		blurb: {
			fr: 'Les surprises qui survivent à la relecture : `__dirname` en ESM, `exit` qui tronque, `console.log` d’une erreur, `existsSync`.',
			en: 'The surprises that survive a careful read: `__dirname` in ESM, `exit` that truncates, `console.log` of an error, `existsSync`.'
		}
	}
];

export const themeSlugs: string[] = themes.map((theme) => theme.slug);

/** The themes of one locale, in reading order, prose already resolved. */
export const themesFor = (lang: unknown): Theme[] =>
	themes.map((theme) => ({
		slug: theme.slug,
		title: localized(theme.title, lang),
		blurb: localized(theme.blurb, lang)
	}));

// A half-translated theme cannot be imported at all: the build fails here.
for (const theme of themes) {
	assertLocalized(theme.title, `theme "${theme.slug}" (title)`);
	assertLocalized(theme.blurb, `theme "${theme.slug}" (blurb)`);
}
