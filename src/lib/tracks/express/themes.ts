/**
 * Single source of truth for the themes shared by the cheatsheet, the QCM and
 * the drills. `slug` is the folder name of the markdown file and the
 * QCM/drill theme key, so it never changes with the locale.
 *
 * Titles and blurbs are per-locale: a page asks `themesFor(lang)` and gets back
 * the flat shape it renders. `ThemeSeed` requires both locales, and there is no
 * fallback: a missing translation is a type error, not an empty heading.
 *
 * The order is the reading order: what a request goes through, in the order it
 * goes through it, then the pieces a project adds on top, and the surprises
 * last.
 */
import type { Theme, ThemeSeed } from '../../types.ts';
import { assertLocalized, localized } from './localized.ts';

export const themes: ThemeSeed[] = [
	{
		slug: 'routing',
		title: { fr: 'Routage', en: 'Routing' },
		blurb: {
			fr: '`app.get` contre `app.use`, paramètres `:id`, ordre de correspondance, `*`, barre finale, 404.',
			en: '`app.get` versus `app.use`, `:id` parameters, match order, `*`, trailing slash, 404.'
		}
	},
	{
		slug: 'middleware',
		title: { fr: 'Middleware', en: 'Middleware' },
		blurb: {
			fr: 'L’ordre de la pile, `next()` qui rend la main, `next(\'route\')`, ce qu’un middleware peut lire.',
			en: 'The stack order, `next()` that hands over, `next(\'route\')`, what a middleware may read.'
		}
	},
	{
		slug: 'errors',
		title: { fr: 'Erreurs', en: 'Errors' },
		blurb: {
			fr: 'Gestionnaires à quatre arguments, `next(err)`, exceptions synchrones et rejets asynchrones, réponses déjà parties.',
			en: 'Four-argument handlers, `next(err)`, synchronous throws and asynchronous rejections, responses already sent.'
		}
	},
	{
		slug: 'request',
		title: { fr: 'Requête', en: 'Request' },
		blurb: {
			fr: '`params`, `query`, `body`, `get()`, en-têtes, `path`, `ip` : ce qui est lu et ce qui est deviné.',
			en: '`params`, `query`, `body`, `get()`, headers, `path`, `ip`: what is read and what is guessed.'
		}
	},
	{
		slug: 'body',
		title: { fr: 'Corps de requête', en: 'Request body' },
		blurb: {
			fr: '`express.json()` et `urlencoded`, corps absent contre corps vide, JSON invalide, limite de taille.',
			en: '`express.json()` and `urlencoded`, missing body versus empty body, invalid JSON, size limit.'
		}
	},
	{
		slug: 'response',
		title: { fr: 'Réponse', en: 'Response' },
		blurb: {
			fr: '`send` contre `json`, statut implicite, `sendStatus`, `redirect`, `set`, en-têtes et ETag.',
			en: '`send` versus `json`, implicit status, `sendStatus`, `redirect`, `set`, headers and ETag.'
		}
	},
	{
		slug: 'routers',
		title: { fr: 'Routeurs', en: 'Routers' },
		blurb: {
			fr: '`express.Router()`, montage, préfixes, `mergeParams`, un routeur monté deux fois.',
			en: '`express.Router()`, mounting, prefixes, `mergeParams`, one router mounted twice.'
		}
	},
	{
		slug: 'static',
		title: { fr: 'Fichiers statiques', en: 'Static files' },
		blurb: {
			fr: '`express.static`, ordre avec les routes, `index.html`, `fallthrough`, traversée de chemin.',
			en: '`express.static`, order against routes, `index.html`, `fallthrough`, path traversal.'
		}
	},
	{
		slug: 'testing',
		title: { fr: 'Tester une app', en: 'Testing an app' },
		blurb: {
			fr: 'Construire l’app sans port, envoyer une requête en mémoire, lire statut, en-têtes et corps.',
			en: 'Building the app without a port, sending an in-memory request, reading status, headers and body.'
		}
	},
	{
		slug: 'traps',
		title: { fr: 'Pièges', en: 'Traps' },
		blurb: {
			fr: 'Les surprises qui survivent à la relecture : `send` après `next`, arité d’un gestionnaire d’erreur, `body` absent.',
			en: 'The surprises that survive a careful read: `send` after `next`, error-handler arity, missing `body`.'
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
