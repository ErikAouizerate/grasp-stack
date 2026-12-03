/**
 * Single source of truth for the themes shared by the cheatsheet, the QCM and
 * the drills. `slug` is the folder name of the markdown file and the
 * QCM/drill theme key, so it never changes with the locale.
 *
 * Titles and blurbs are per-locale: a page asks `themesFor(lang)` and gets back
 * the flat shape it renders. `ThemeSeed` requires both locales, and there is no
 * fallback: a missing translation is a type error, not an empty heading.
 *
 * The order is the reading order: what the compiler erases first, then the
 * static machinery, then the shapes that survive into the runtime, then the
 * grab bag of surprises at the end.
 */
import type { Theme, ThemeSeed } from '../../types.ts';
import { assertLocalized, localized } from './localized.ts';

export const themes: ThemeSeed[] = [
	{
		slug: 'erasure',
		title: { fr: 'Ce que les types effacent', en: 'What the types erase' },
		blurb: {
			fr: '`as`, `!`, interfaces, génériques : rien ne survit à l’exécution, et c’est le sujet.',
			en: '`as`, `!`, interfaces, generics: nothing survives execution, and that is the point.'
		}
	},
	{
		slug: 'inference',
		title: { fr: 'Annotations et inférence', en: 'Annotations and inference' },
		blurb: {
			fr: 'Types littéraux, élargissement, `as const`, `satisfies`, ce que le compilateur devine seul.',
			en: 'Literal types, widening, `as const`, `satisfies`, what the compiler works out alone.'
		}
	},
	{
		slug: 'narrowing',
		title: { fr: 'Rétrécissement', en: 'Narrowing' },
		blurb: {
			fr: '`typeof`, `in`, `instanceof`, unions discriminées, `never` et exhaustivité.',
			en: '`typeof`, `in`, `instanceof`, discriminated unions, `never` and exhaustiveness.'
		}
	},
	{
		slug: 'generics',
		title: { fr: 'Génériques', en: 'Generics' },
		blurb: {
			fr: 'Inférence au site d’appel, contraintes, `keyof`, défauts, variance des tableaux.',
			en: 'Inference at the call site, constraints, `keyof`, defaults, array variance.'
		}
	},
	{
		slug: 'objects',
		title: { fr: 'Objets et interfaces', en: 'Objects and interfaces' },
		blurb: {
			fr: '`interface` contre `type`, champs optionnels et `readonly`, index signatures, typage structurel.',
			en: '`interface` versus `type`, optional and `readonly` fields, index signatures, structural typing.'
		}
	},
	{
		slug: 'classes',
		title: { fr: 'Classes et modificateurs', en: 'Classes and modifiers' },
		blurb: {
			fr: '`private` contre `#`, propriétés de paramètre, `abstract`, champs déclarés.',
			en: '`private` versus `#`, parameter properties, `abstract`, declared fields.'
		}
	},
	{
		slug: 'functions',
		title: { fr: 'Fonctions et surcharges', en: 'Functions and overloads' },
		blurb: {
			fr: 'Surcharges, paramètres optionnels et par défaut, `this` typé, `void` contre `undefined`.',
			en: 'Overloads, optional and default parameters, typed `this`, `void` versus `undefined`.'
		}
	},
	{
		slug: 'enums',
		title: { fr: 'Enums et namespaces', en: 'Enums and namespaces' },
		blurb: {
			fr: 'Ce qu’un `enum` émet vraiment, `const enum`, mapping inverse, `namespace` compilé.',
			en: 'What an `enum` really emits, `const enum`, reverse mapping, compiled `namespace`.'
		}
	},
	{
		slug: 'strict',
		title: { fr: 'Mode strict et null', en: 'Strict mode and null' },
		blurb: {
			fr: '`strictNullChecks`, `?`, `??` contre `||`, `?.`, indices et propriétés qui peuvent manquer.',
			en: '`strictNullChecks`, `?`, `??` versus `||`, `?.`, indices and properties that may be missing.'
		}
	},
	{
		slug: 'traps',
		title: { fr: 'Pièges', en: 'Traps' },
		blurb: {
			fr: '`any` contagieux, `Object.keys`, `readonly` décoratif, tableaux covariants.',
			en: 'Contagious `any`, `Object.keys`, decorative `readonly`, covariant arrays.'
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
