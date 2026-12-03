/**
 * Single source of truth for the themes shared by the cheatsheet, the QCM and
 * the drills. `slug` is the folder name of the markdown file and the
 * QCM/drill theme key, so it never changes with the locale.
 *
 * Titles and blurbs are per-locale: a page asks `themesFor(lang)` and gets back
 * the flat shape it renders. `ThemeSeed` requires both locales, and there is no
 * fallback: a missing translation is a type error, not an empty heading.
 *
 * The order is the reading order: what a value is, how the built-in types
 * behave, the composite types, the two interfaces every Go program uses
 * (methods, errors), the control flow that is easy to misread (`defer`), then
 * the runtime (`goroutines`), and the grab bag of idioms that bite.
 */
import type { Theme, ThemeSeed } from '../../types.ts';
import { assertLocalized, localized } from './localized.ts';

export const themes: ThemeSeed[] = [
	{
		slug: 'types',
		title: { fr: 'Types et valeurs zéro', en: 'Types and zero values' },
		blurb: {
			fr: '`int` et `float64` ne se mélangent pas, conversions, `rune` contre `byte`, valeurs zéro, `nil` typé.',
			en: '`int` and `float64` do not mix, conversions, `rune` versus `byte`, zero values, typed `nil`.'
		}
	},
	{
		slug: 'strings',
		title: { fr: 'Chaînes, runes, octets', en: 'Strings, runes, bytes' },
		blurb: {
			fr: '`len` compte des octets, `range` donne des runes, `strings.Builder`, `TrimPrefix`, concaténation.',
			en: '`len` counts bytes, `range` yields runes, `strings.Builder`, `TrimPrefix`, concatenation.'
		}
	},
	{
		slug: 'slices',
		title: { fr: 'Slices', en: 'Slices' },
		blurb: {
			fr: '`len` contre `cap`, `append` qui partage le tableau, découpe à trois indices, `copy`, `nil` slice.',
			en: '`len` versus `cap`, `append` sharing the array, three-index slicing, `copy`, `nil` slice.'
		}
	},
	{
		slug: 'maps',
		title: { fr: 'Maps', en: 'Maps' },
		blurb: {
			fr: 'Map `nil` en écriture, `comma ok`, ordre d’itération, `delete`, pointeur contre valeur.',
			en: 'Writing to a `nil` map, `comma ok`, iteration order, `delete`, pointer versus value.'
		}
	},
	{
		slug: 'structs',
		title: { fr: 'Structs et méthodes', en: 'Structs and methods' },
		blurb: {
			fr: 'Copie par valeur, récepteur pointeur ou valeur, embarquement, comparaison, champs exportés.',
			en: 'Copy by value, pointer or value receivers, embedding, comparison, exported fields.'
		}
	},
	{
		slug: 'interfaces',
		title: { fr: 'Interfaces', en: 'Interfaces' },
		blurb: {
			fr: 'Interface `nil` qui contient un pointeur `nil`, assertion, type switch, *method set*, interface vide.',
			en: 'A `nil` interface holding a `nil` pointer, assertions, type switch, method sets, empty interface.'
		}
	},
	{
		slug: 'errors',
		title: { fr: 'Erreurs et panic', en: 'Errors and panic' },
		blurb: {
			fr: '`errors.Is` contre `==`, `%w`, `errors.As`, `panic` et `recover`, erreurs sentinelles.',
			en: '`errors.Is` versus `==`, `%w`, `errors.As`, `panic` and `recover`, sentinel errors.'
		}
	},
	{
		slug: 'defer',
		title: { fr: 'defer et portée', en: 'defer and scope' },
		blurb: {
			fr: 'Arguments évalués à l’appel, ordre inversé, retours nommés, variables capturées par `range`, ombrage.',
			en: 'Arguments evaluated at the call, reverse order, named results, `range` capture, shadowing.'
		}
	},
	{
		slug: 'concurrency',
		title: { fr: 'Goroutines et canaux', en: 'Goroutines and channels' },
		blurb: {
			fr: 'Canaux tamponnés, `close` et réception zéro, `select`, `sync.WaitGroup`, fuites et course.',
			en: 'Buffered channels, `close` and zero reception, `select`, `sync.WaitGroup`, leaks and races.'
		}
	},
	{
		slug: 'traps',
		title: { fr: 'Pièges', en: 'Traps' },
		blurb: {
			fr: 'Les surprises qui survivent à la relecture : `:=` qui ombrage, `range` qui copie, `switch` sans `break`, division entière.',
			en: 'The surprises that survive a careful read: `:=` shadowing, `range` copying, `switch` without `break`, integer division.'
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
