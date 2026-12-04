/**
 * Single source of truth for the themes shared by the cheatsheet, the QCM and
 * the drills. `slug` is the folder name of the markdown file and the
 * QCM/drill theme key, so it never changes with the locale.
 *
 * Titles and blurbs are per-locale: a page asks `themesFor(lang)` and gets back
 * the flat shape it renders. `ThemeSeed` requires both locales, and there is no
 * fallback: a missing translation is a type error, not an empty heading.
 *
 * The order is the reading order: what a component is, then the hooks that keep
 * it alive, then the tools that decide when it re-renders, and last the
 * surprises that survive a careful read.
 */
import type { Theme, ThemeSeed } from '../../types.ts';
import { assertLocalized, localized } from './localized.ts';

export const themes: ThemeSeed[] = [
	{
		slug: 'rendering',
		title: { fr: 'Rendu', en: 'Rendering' },
		blurb: {
			fr: 'Un composant est une fonction : éléments, `createElement`, `children`, `null`, fragments et ce que React écrit dans le DOM.',
			en: 'A component is a function: elements, `createElement`, `children`, `null`, fragments and what React writes into the DOM.'
		}
	},
	{
		slug: 'hooks',
		title: { fr: 'Hooks', en: 'Hooks' },
		blurb: {
			fr: 'L’ordre d’appel, `useState`, `useRef`, `useMemo`, `useCallback`, hooks personnalisés et les règles que le moteur fait respecter.',
			en: 'Call order, `useState`, `useRef`, `useMemo`, `useCallback`, custom hooks and the rules the engine enforces.'
		}
	},
	{
		slug: 'effects',
		title: { fr: 'Effets', en: 'Effects' },
		blurb: {
			fr: 'Tableau de dépendances, nettoyage, double appel en `StrictMode`, effets asynchrones et courses de résultats.',
			en: 'Dependency array, cleanup, double invocation under `StrictMode`, asynchronous effects and result races.'
		}
	},
	{
		slug: 'state',
		title: { fr: 'État', en: 'State' },
		blurb: {
			fr: 'Lots de mises à jour, fonctions de mise à jour, closures périmées, objets et tableaux, `useReducer`, état dérivé.',
			en: 'Update batching, updater functions, stale closures, objects and arrays, `useReducer`, derived state.'
		}
	},
	{
		slug: 'lists',
		title: { fr: 'Listes et clés', en: 'Lists and keys' },
		blurb: {
			fr: 'Réconciliation par `key`, clé d’index, remontage, `key` sur un fragment, ordre et doublons.',
			en: 'Reconciliation by `key`, index keys, remounting, `key` on a fragment, order and duplicates.'
		}
	},
	{
		slug: 'context',
		title: { fr: 'Contexte', en: 'Context' },
		blurb: {
			fr: 'Valeur par défaut, fournisseurs imbriqués, identité de la valeur, propagation du rendu, contexte et `memo`.',
			en: 'Default value, nested providers, value identity, render propagation, context and `memo`.'
		}
	},
	{
		slug: 'memo',
		title: { fr: 'Mémoïsation', en: 'Memoisation' },
		blurb: {
			fr: '`memo`, `useMemo`, `useCallback`, égalité référentielle, `children` en prop et les pièges du comparateur.',
			en: '`memo`, `useMemo`, `useCallback`, referential equality, `children` as a prop and comparator traps.'
		}
	},
	{
		slug: 'refs',
		title: { fr: 'Refs et DOM', en: 'Refs and DOM' },
		blurb: {
			fr: '`useRef` contre l’état, refs de rappel, `ref` en prop, `forwardRef`, `useImperativeHandle` et accès au nœud.',
			en: '`useRef` versus state, callback refs, `ref` as a prop, `forwardRef`, `useImperativeHandle` and node access.'
		}
	},
	{
		slug: 'concurrency',
		title: { fr: 'Concurrence', en: 'Concurrency' },
		blurb: {
			fr: 'Lots et priorités, `startTransition`, `useDeferredValue`, `Suspense`, `lazy`, frontières d’erreur et portails.',
			en: 'Batches and priorities, `startTransition`, `useDeferredValue`, `Suspense`, `lazy`, error boundaries and portals.'
		}
	},
	{
		slug: 'traps',
		title: { fr: 'Pièges', en: 'Traps' },
		blurb: {
			fr: 'Les surprises qui survivent à la relecture : closures, hydrate, `useId`, `StrictMode`, identité et ordre.',
			en: 'The surprises that survive a careful read: closures, hydration, `useId`, `StrictMode`, identity and order.'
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
