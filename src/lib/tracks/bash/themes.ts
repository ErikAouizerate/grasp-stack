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
		title: { fr: 'Commandes et guillemets', en: 'Commands and quoting' },
		blurb: {
			fr: 'Ordre des mots, guillemets simples et doubles, substitutions, séparateurs, statut de sortie.',
			en: 'Word order, single and double quotes, substitutions, separators, exit status.'
		}
	},
	{
		slug: 'variables',
		title: { fr: 'Variables et expansion', en: 'Variables and expansion' },
		blurb: {
			fr: 'Assignation, `${var}`, valeurs par défaut, longueur, suffixes, casse, `local`, `export`.',
			en: 'Assignment, `${var}`, defaults, length, suffixes, case, `local`, `export`.'
		}
	},
	{
		slug: 'tests',
		title: { fr: 'Tests et conditions', en: 'Tests and conditions' },
		blurb: {
			fr: '`[ ]` contre `[[ ]]`, opérateurs de fichier, comparaisons numériques et de chaînes, `&&`/`||`.',
			en: '`[ ]` versus `[[ ]]`, file operators, numeric and string comparisons, `&&`/`||`.'
		}
	},
	{
		slug: 'pipes',
		title: { fr: 'Pipes et redirections', en: 'Pipes and redirections' },
		blurb: {
			fr: '`|`, `>`, `>>`, `2>&1`, l’ordre compte, `tee`, here-doc, substitution de processus.',
			en: '`|`, `>`, `>>`, `2>&1`, order matters, `tee`, here-doc, process substitution.'
		}
	},
	{
		slug: 'erreurs',
		title: { fr: 'Codes de retour et erreurs', en: 'Exit codes and errors' },
		blurb: {
			fr: '`$?`, `set -e`, `set -u`, `pipefail`, `trap`, et les échecs qui passent inaperçus.',
			en: '`$?`, `set -e`, `set -u`, `pipefail`, `trap`, and the failures that go unnoticed.'
		}
	},
	{
		slug: 'boucles',
		title: { fr: 'Boucles et lecture', en: 'Loops and reading' },
		blurb: {
			fr: '`for`, `while`, `until`, `read -r`, `IFS`, motifs, `shift`, et le sous-shell qui avale les variables.',
			en: '`for`, `while`, `until`, `read -r`, `IFS`, globs, `shift`, and the subshell that swallows variables.'
		}
	},
	{
		slug: 'texte',
		title: { fr: 'Traitement de texte', en: 'Text processing' },
		blurb: {
			fr: '`cut`, `sed`, `tr`, `sort`, `uniq`, `grep`, `awk` : les applets qui remplacent un script.',
			en: '`cut`, `sed`, `tr`, `sort`, `uniq`, `grep`, `awk`: the applets that replace a whole script.'
		}
	},
	{
		slug: 'fichiers',
		title: { fr: 'Fichiers et chemins', en: 'Files and paths' },
		blurb: {
			fr: '`find`, `-exec {} +`, `xargs -0`, `mktemp`, `basename`, `dirname`, et les espaces dans les noms.',
			en: '`find`, `-exec {} +`, `xargs -0`, `mktemp`, `basename`, `dirname`, and spaces in file names.'
		}
	},
	{
		slug: 'fonctions',
		title: { fr: 'Fonctions et portée', en: 'Functions and scope' },
		blurb: {
			fr: 'Définition, `$@` contre `$*`, `return` contre `exit`, portée des variables, `source`.',
			en: 'Definition, `$@` versus `$*`, `return` versus `exit`, variable scope, `source`.'
		}
	},
	{
		slug: 'pieges',
		title: { fr: 'Les pièges', en: 'The traps' },
		blurb: {
			fr: 'Découpage des mots, globbing, `$var` non cité, `read` sans `-r`, `set -e` qui ne se déclenche pas.',
			en: 'Word splitting, globbing, unquoted `$var`, `read` without `-r`, `set -e` that does not fire.'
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
