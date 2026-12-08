/**
 * Single source of truth for the themes shared by the cheatsheet, the QCM and
 * the drills. `slug` is the folder name of the markdown file and the
 * QCM/drill theme key, so it never changes with the locale.
 *
 * Titles and blurbs are per-locale: a page asks `themesFor(lang)` and gets back
 * the flat shape it renders. `ThemeSeed` requires both locales, and there is no
 * fallback: a missing translation is a type error, not an empty heading.
 */
import type { Theme, ThemeSeed } from '../../types.ts';
import { assertLocalized, localized } from './localized.ts';

export const themes: ThemeSeed[] = [
	{
		slug: 'bases',
		title: { fr: 'Types, opérateurs, vérité', en: 'Types, operators, truthiness' },
		blurb: {
			fr: 'int/float/bool/None, division, modulo, arrondis, comparaisons, conversions, truthiness.',
			en: 'int/float/bool/None, division, modulo, rounding, comparisons, conversions, truthiness.'
		}
	},
	{
		slug: 'chaines',
		title: { fr: 'Chaînes de caractères', en: 'Strings' },
		blurb: {
			fr: 'Slicing, split/join, strip, find, formatage f-string, méthodes de test, immuabilité.',
			en: 'Slicing, split/join, strip, find, f-string formatting, test methods, immutability.'
		}
	},
	{
		slug: 'listes',
		title: { fr: 'Listes et tuples', en: 'Lists and tuples' },
		blurb: {
			fr: 'Mutabilité, méthodes, copies et alias, tri, slicing, dépaquetage, complexité.',
			en: 'Mutability, methods, copies and aliases, sorting, slicing, unpacking, complexity.'
		}
	},
	{
		slug: 'dicts-sets',
		title: { fr: 'Dicts et sets', en: 'Dicts and sets' },
		blurb: {
			fr: 'Clés hashables, get/setdefault, ordre, fusion, opérations ensemblistes, déduplication.',
			en: 'Hashable keys, get/setdefault, ordering, merging, set operations, deduplication.'
		}
	},
	{
		slug: 'collections',
		title: { fr: 'collections', en: 'collections' },
		blurb: {
			fr: 'Counter, defaultdict, deque, namedtuple : le quatuor qui remplace des boucles.',
			en: 'Counter, defaultdict, deque, namedtuple: four classes that replace whole loops.'
		}
	},
	{
		slug: 'iteration',
		title: { fr: 'Compréhensions et itération', en: 'Comprehensions and iteration' },
		blurb: {
			fr: 'Comprehensions, générateurs, zip/enumerate, unpacking, itertools, functools.',
			en: 'Comprehensions, generators, zip/enumerate, unpacking, itertools, functools.'
		}
	},
	{
		slug: 'fonctions',
		title: { fr: 'Fonctions et classes', en: 'Functions and classes' },
		blurb: {
			fr: 'Arguments, portée, fermetures, décorateurs, dataclass, propriétés, héritage.',
			en: 'Arguments, scope, closures, decorators, dataclass, properties, inheritance.'
		}
	},
	{
		slug: 'classes',
		title: { fr: 'Classes et objets', en: 'Classes and objects' },
		blurb: {
			fr: 'Attributs de classe et d’instance, self, héritage et MRO, composition, méthodes spéciales, context managers, décorateurs, dataclass, ABC.',
			en: 'Class and instance attributes, self, inheritance and MRO, composition, special methods, context managers, decorators, dataclass, ABC.'
		}
	},
	{
		slug: 'fichiers',
		title: { fr: 'Fichiers, texte, dates', en: 'Files, text, dates' },
		blurb: {
			fr: 'open/with, encodages, pathlib, JSON, CSV, datetime, expressions régulières.',
			en: 'open/with, encodings, pathlib, JSON, CSV, datetime, regular expressions.'
		}
	},
	{
		slug: 'stdlib',
		title: { fr: 'Stdlib algorithmique', en: 'Algorithmic stdlib' },
		blurb: {
			fr: 'bisect, heapq, math, statistics, random, time : les modules qui font gagner du temps.',
			en: 'bisect, heapq, math, statistics, random, time: the modules that save you time.'
		}
	},
	{
		slug: 'numpy',
		title: { fr: 'NumPy', en: 'NumPy' },
		blurb: {
			fr: 'ndarray, dtype, shape, indexation booléenne, broadcasting, axes, agrégations.',
			en: 'ndarray, dtype, shape, boolean indexing, broadcasting, axes, aggregations.'
		}
	},
	{
		slug: 'pandas',
		title: { fr: 'pandas', en: 'pandas' },
		blurb: {
			fr: 'Series/DataFrame, loc/iloc, filtres, groupby, merge, NaN, dates, valeur manquante.',
			en: 'Series/DataFrame, loc/iloc, filters, groupby, merge, NaN, dates, missing values.'
		}
	},
	{
		slug: 'pieges',
		title: { fr: 'Les pièges', en: 'The traps' },
		blurb: {
			fr: 'Les erreurs qui coûtent des points : mutation, alias, défauts mutables, bornes, arrondis.',
			en: 'The mistakes that cost you points: mutation, aliases, mutable defaults, bounds, rounding.'
		}
	},
	{
		slug: 'debug',
		title: { fr: 'Déboguer', en: 'Debugging' },
		blurb: {
			fr: 'Traceback, print et repr, pdb, logging, profileurs, outils du poste : lire une erreur et la localiser.',
			en: 'Traceback, print and repr, pdb, logging, profilers, local tools: reading an error and locating it.'
		}
	},
	{
		slug: 'metier',
		title: { fr: 'Métier : climat, formats, carto', en: 'Domain: weather, formats, mapping' },
		blurb: {
			fr: 'Vocabulaire météo, netCDF/GRIB/BUFR, chaîne pandas-polars-xarray, cartographie web.',
			en: 'Weather vocabulary, netCDF/GRIB/BUFR, the pandas-polars-xarray chain, web mapping.'
		}
	}
];

for (const theme of themes) {
	assertLocalized(theme.title, `theme "${theme.slug}" (title)`);
	assertLocalized(theme.blurb, `theme "${theme.slug}" (blurb)`);
}

export const themeSlugs: string[] = themes.map((theme) => theme.slug);

/** The flat `{ slug, title, blurb }` shape the pages render, for one locale. */
export const themesFor = (lang: unknown): Theme[] =>
	themes.map((theme) => ({
		slug: theme.slug,
		title: localized(theme.title, lang),
		blurb: localized(theme.blurb, lang)
	}));
