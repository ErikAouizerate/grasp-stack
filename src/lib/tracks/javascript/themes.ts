/**
 * Single source of truth for the themes shared by the cheatsheet, the QCM and
 * the drills. `slug` is the folder name of the markdown file and the
 * QCM/drill theme key, so it never changes with the locale.
 *
 * Titles and blurbs are per-locale: a page asks `themesFor(lang)` and gets back
 * the flat shape it renders. `ThemeSeed` requires both locales, and there is no
 * fallback: a missing translation is a type error, not an empty heading.
 *
 * The order is the reading order: the semantics of a value first, the runtime
 * last, the grab bag of surprises at the end.
 */
import type { Theme, ThemeSeed } from '../../types.ts';
import { assertLocalized, localized } from './localized.ts';

export const themes: ThemeSeed[] = [
	{
		slug: 'values',
		title: { fr: 'Valeurs et coercion', en: 'Values and coercion' },
		blurb: {
			fr: '`==` contre `===`, NaN, truthiness, `+` qui concatène, `parseInt`, `Object.is`.',
			en: '`==` versus `===`, NaN, truthiness, `+` that concatenates, `parseInt`, `Object.is`.'
		}
	},
	{
		slug: 'strings',
		title: { fr: 'Chaînes', en: 'Strings' },
		blurb: {
			fr: 'Gabarits, immuabilité, unités UTF-16, `replaceAll`, `padStart`, `split`/`join`, tri.',
			en: 'Templates, immutability, UTF-16 units, `replaceAll`, `padStart`, `split`/`join`, sorting.'
		}
	},
	{
		slug: 'arrays',
		title: { fr: 'Tableaux', en: 'Arrays' },
		blurb: {
			fr: 'Tri par défaut, tableaux creux, `splice` contre `slice`, mutation, `flat`, déstructuration.',
			en: 'Default sort, sparse arrays, `splice` versus `slice`, mutation, `flat`, destructuring.'
		}
	},
	{
		slug: 'objects',
		title: { fr: 'Objets', en: 'Objects' },
		blurb: {
			fr: 'Références, copie superficielle, ordre des clés, `in` contre `hasOwn`, gel, accès sûr.',
			en: 'References, shallow copy, key order, `in` versus `hasOwn`, freezing, safe access.'
		}
	},
	{
		slug: 'functions',
		title: { fr: 'Fonctions et closures', en: 'Functions and closures' },
		blurb: {
			fr: 'Hoisting, paramètres par défaut, `rest`/`spread`, closures, fonctions fléchées.',
			en: 'Hoisting, default parameters, `rest`/`spread`, closures, arrow functions.'
		}
	},
	{
		slug: 'this-binding',
		title: { fr: 'this et le site d’appel', en: 'this and the call site' },
		blurb: {
			fr: '`this` perdu, fléchées lexicales, `call`/`bind`, méthodes détachées, callbacks.',
			en: 'Lost `this`, lexical arrows, `call`/`bind`, detached methods, callbacks.'
		}
	},
	{
		slug: 'classes',
		title: { fr: 'Prototypes et classes', en: 'Prototypes and classes' },
		blurb: {
			fr: 'Chaîne de prototypes, `class`, champs privés, `super`, `instanceof`, `new`.',
			en: 'Prototype chain, `class`, private fields, `super`, `instanceof`, `new`.'
		}
	},
	{
		slug: 'async',
		title: { fr: 'Promesses et async', en: 'Promises and async' },
		blurb: {
			fr: 'Microtâches, ordre d’exécution, `await` sur une non-promesse, `all` contre `allSettled`.',
			en: 'Microtasks, execution order, `await` on a non-promise, `all` versus `allSettled`.'
		}
	},
	{
		slug: 'modules',
		title: { fr: 'Modules', en: 'Modules' },
		blurb: {
			fr: 'ESM contre CommonJS, exports vivants, `import` hissé, import dynamique, interop.',
			en: 'ESM versus CommonJS, live bindings, hoisted `import`, dynamic import, interop.'
		}
	},
	{
		slug: 'traps',
		title: { fr: 'Pièges', en: 'Traps' },
		blurb: {
			fr: 'Les surprises qui survivent à la relecture : `typeof null`, ASI, `[] + {}`, `sort`.',
			en: 'The surprises that survive a careful read: `typeof null`, ASI, `[] + {}`, `sort`.'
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
