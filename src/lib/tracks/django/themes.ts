/**
 * Single source of truth for the themes shared by the cheatsheet, the QCM and
 * the drills. `slug` is the folder name of the markdown file and the
 * QCM/drill theme key, so it never changes with the locale.
 *
 * Titles and blurbs are per-locale: a page asks `themesFor(lang)` and gets back
 * the flat shape it renders. `ThemeSeed` requires both locales, and there is no
 * fallback: a missing translation is a type error, not an empty heading.
 *
 * The order is the order a request walks through a project: the data, the
 * schema it produces, the queries that read and write it, the views that
 * expose it, then the knobs and the API on top.
 */
import type { Theme, ThemeSeed } from '../../types.ts';
import { assertLocalized, localized } from './localized.ts';

export const themes: ThemeSeed[] = [
	{
		slug: 'models',
		title: { fr: 'Modèles et champs', en: 'Models and fields' },
		blurb: {
			fr: '`null` contre `blank`, `default` appelable, `auto_now`, `__str__`, `Meta`, `DecimalField`, migrations de champ.',
			en: '`null` versus `blank`, callable `default`, `auto_now`, `__str__`, `Meta`, `DecimalField`, field migrations.'
		}
	},
	{
		slug: 'migrations',
		title: { fr: 'Migrations', en: 'Migrations' },
		blurb: {
			fr: '`makemigrations` contre `migrate`, `RunPython`, `--fake`, dépendances, `sqlmigrate`, migrations écrites à la main.',
			en: '`makemigrations` versus `migrate`, `RunPython`, `--fake`, dependencies, `sqlmigrate`, hand-written migrations.'
		}
	},
	{
		slug: 'queryset',
		title: { fr: 'QuerySet et paresse', en: 'QuerySet and laziness' },
		blurb: {
			fr: 'Un `QuerySet` ne touche pas la base avant d’être évalué : `count` contre `len`, `exists`, slices, cache, `repr`.',
			en: 'A `QuerySet` does not hit the database until it is evaluated: `count` versus `len`, `exists`, slices, cache, `repr`.'
		}
	},
	{
		slug: 'lookups',
		title: { fr: 'Filtres et lookups', en: 'Filters and lookups' },
		blurb: {
			fr: '`__in`, `__isnull`, `__contains` contre `__icontains`, `Q`, `F`, `exclude` qui n’est pas `filter`, exceptions de `get()`.',
			en: '`__in`, `__isnull`, `__contains` versus `__icontains`, `Q`, `F`, `exclude` that is not `filter`, `get()` exceptions.'
		}
	},
	{
		slug: 'relations',
		title: { fr: 'Relations', en: 'Relations' },
		blurb: {
			fr: 'Clé étrangère et `_id`, `related_name`, `on_delete`, many-to-many, `select_related` contre `prefetch_related`, N+1.',
			en: 'Foreign key and `_id`, `related_name`, `on_delete`, many-to-many, `select_related` versus `prefetch_related`, N+1.'
		}
	},
	{
		slug: 'writes',
		title: { fr: 'Écritures et transactions', en: 'Writes and transactions' },
		blurb: {
			fr: '`create` contre `save`, `update` sur un queryset, `bulk_create` et ses angles morts, `atomic`, `select_for_update`.',
			en: '`create` versus `save`, `update` on a queryset, `bulk_create` and its blind spots, `atomic`, `select_for_update`.'
		}
	},
	{
		slug: 'views',
		title: { fr: 'Vues et URLs', en: 'Views and URLs' },
		blurb: {
			fr: '`HttpResponse` contre `render`, `request.GET`, `get_object_or_404`, `reverse`, vues par classe et `as_view()`.',
			en: '`HttpResponse` versus `render`, `request.GET`, `get_object_or_404`, `reverse`, class-based views and `as_view()`.'
		}
	},
	{
		slug: 'forms',
		title: { fr: 'Formulaires', en: 'Forms' },
		blurb: {
			fr: 'Form lié ou non, `is_valid()`, `cleaned_data`, `ModelForm` et `fields`, `commit=False`, CSRF, rendu des erreurs.',
			en: 'Bound or unbound form, `is_valid()`, `cleaned_data`, `ModelForm` and `fields`, `commit=False`, CSRF, error rendering.'
		}
	},
	{
		slug: 'settings',
		title: { fr: 'Réglages et apps', en: 'Settings and apps' },
		blurb: {
			fr: '`INSTALLED_APPS`, `DEBUG`, `ALLOWED_HOSTS`, `AUTH_USER_MODEL`, `USE_TZ` et dates naïves, fichiers statiques.',
			en: '`INSTALLED_APPS`, `DEBUG`, `ALLOWED_HOSTS`, `AUTH_USER_MODEL`, `USE_TZ` and naive dates, static files.'
		}
	},
	{
		slug: 'api',
		title: { fr: 'API JSON et DRF', en: 'JSON API and DRF' },
		blurb: {
			fr: 'Sérialiseurs, `Response` et codes, `ViewSet`, `@action`, permissions, pagination — et la couche Django qui les porte.',
			en: 'Serializers, `Response` and status codes, `ViewSet`, `@action`, permissions, pagination — and the Django layer underneath.'
		}
	}
];

/** Every slug, in reading order: the drill and question banks key off it. */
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
