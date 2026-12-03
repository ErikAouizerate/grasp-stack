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
		title: { fr: 'Sélection et vérité', en: 'Selection and truth' },
		blurb: {
			fr: 'SELECT, WHERE, NULL en trois valeurs, IS NULL, DISTINCT, LIMIT : ce que renvoie une requête, pas ce qu’on croit lire.',
			en: 'SELECT, WHERE, NULL three-valued logic, IS NULL, DISTINCT, LIMIT: what a query returns, not what it looks like it reads.'
		}
	},
	{
		slug: 'tri',
		title: { fr: 'Tri et pagination', en: 'Ordering and paging' },
		blurb: {
			fr: 'ORDER BY, place des NULL, ex æquo, LIMIT/OFFSET, COLLATE : l’ordre n’existe que si tu l’écris.',
			en: 'ORDER BY, where NULLs land, ties, LIMIT/OFFSET, COLLATE: an order only exists when you write it.'
		}
	},
	{
		slug: 'agregats',
		title: { fr: 'Agrégats et groupes', en: 'Aggregates and groups' },
		blurb: {
			fr: 'COUNT(*) contre COUNT(colonne), GROUP BY, HAVING contre WHERE, SUM et AVG sur du vide ou du NULL.',
			en: 'COUNT(*) versus COUNT(column), GROUP BY, HAVING versus WHERE, SUM and AVG over nothing or over NULL.'
		}
	},
	{
		slug: 'jointures',
		title: { fr: 'Jointures', en: 'Joins' },
		blurb: {
			fr: 'INNER, LEFT, CROSS, self-join, ON contre WHERE : la ligne qui manque ne revient jamais toute seule.',
			en: 'INNER, LEFT, CROSS, self-joins, ON versus WHERE: a missing row never comes back on its own.'
		}
	},
	{
		slug: 'sous-requetes',
		title: { fr: 'Sous-requêtes', en: 'Subqueries' },
		blurb: {
			fr: 'IN, NOT IN et le NULL qui vide tout, EXISTS, sous-requêtes corrélées, tables dérivées.',
			en: 'IN, NOT IN and the NULL that empties everything, EXISTS, correlated subqueries, derived tables.'
		}
	},
	{
		slug: 'modifications',
		title: { fr: 'Écrire : INSERT, UPDATE, DELETE', en: 'Writing: INSERT, UPDATE, DELETE' },
		blurb: {
			fr: 'UPDATE sans WHERE, RETURNING, UPSERT et index unique, UPDATE … FROM, transactions, conflits.',
			en: 'UPDATE without WHERE, RETURNING, UPSERT and the unique index it needs, UPDATE … FROM, transactions, conflicts.'
		}
	},
	{
		slug: 'schema',
		title: { fr: 'Schéma et types', en: 'Schema and types' },
		blurb: {
			fr: 'Affinité de type, rowid et PRIMARY KEY, NOT NULL, CHECK, clés étrangères désactivées par défaut, index.',
			en: 'Type affinity, rowid and PRIMARY KEY, NOT NULL, CHECK, foreign keys off by default, indexes.'
		}
	},
	{
		slug: 'chaines-dates',
		title: { fr: 'Texte et dates', en: 'Text and dates' },
		blurb: {
			fr: '||, substr, LIKE contre GLOB, replace/trim, date(), julianday, strftime : les dates sont du texte.',
			en: '||, substr, LIKE versus GLOB, replace/trim, date(), julianday, strftime: dates are text.'
		}
	},
	{
		slug: 'fenetres',
		title: { fr: 'Fonctions de fenêtre', en: 'Window functions' },
		blurb: {
			fr: 'OVER, PARTITION BY, ROW_NUMBER contre RANK, LAG/LEAD, cadres : classer sans perdre les lignes.',
			en: 'OVER, PARTITION BY, ROW_NUMBER versus RANK, LAG/LEAD, frames: ranking without losing rows.'
		}
	},
	{
		slug: 'pieges',
		title: { fr: 'Pièges SQLite', en: 'SQLite traps' },
		blurb: {
			fr: 'Affinité qui compare `\'1\'` à `1`, LIKE insensible à la casse, division entière, colonne nue dans GROUP BY, AUTOINCREMENT.',
			en: 'Affinity that compares `\'1\'` to `1`, case-insensitive LIKE, integer division, a bare column in GROUP BY, AUTOINCREMENT.'
		}
	}
];

export const themeSlugs: string[] = themes.map((theme) => theme.slug);

/** The flat shape a page renders: prose resolved for `locale`. */
export const themesFor = (lang: unknown): Theme[] =>
	themes.map((theme) => ({
		slug: theme.slug,
		title: localized(theme.title, lang),
		blurb: localized(theme.blurb, lang)
	}));

// A missing translation must fail at import time, before any page renders.
for (const theme of themes) {
	assertLocalized(theme.title, `theme "${theme.slug}" (title)`);
	assertLocalized(theme.blurb, `theme "${theme.slug}" (blurb)`);
}
