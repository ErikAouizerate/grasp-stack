import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `echo a b   c` ?', en: 'What does `echo a b   c` print?' },
		['a b c', 'a b   c', 'a  b  c', 'abc'],
		0,
		{
			fr: 'Les mots non cités sont découpés puis rejoints par un seul espace : les espaces multiples disparaissent.',
			en: 'Unquoted words are split and then joined by a single space: the extra spaces are gone.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `echo $\'a\\nb\'` ?', en: 'What does `echo $\'a\\nb\'` print?' },
		[
			{ fr: 'deux lignes, `a` puis `b`', en: 'two lines, `a` then `b`' },
			{ fr: 'la ligne `a\\nb`', en: 'the line `a\\nb`' },
			{ fr: '`a`, une tabulation, `b`', en: '`a`, a tab, `b`' },
			{ fr: 'la ligne `ab`', en: 'the line `ab`' }
		],
		0,
		{
			fr: '`$\'…\'` interprète `\\n` comme un vrai retour à la ligne, que `echo` recopie tel quel.',
			en: '`$\'…\'` turns `\\n` into a real newline, which `echo` copies as is.'
		}
	),
	q(
		'facile',
		{ fr: 'Que vaut `echo a#b` ?', en: 'What does `echo a#b` print?' },
		['a#b', 'a', 'ab', 'a b'],
		0,
		{
			fr: 'Un `#` ne commence un commentaire qu’au début d’un mot : collé à `a`, il reste du texte.',
			en: 'A `#` only starts a comment at the beginning of a word: glued to `a`, it stays text.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Dans un dossier vide, que vaut `echo *.log` ?',
			en: 'In an empty directory, what does `echo *.log` print?'
		},
		[
			{ fr: 'le motif `*.log`', en: 'the pattern `*.log`' },
			{ fr: 'une ligne vide', en: 'an empty line' },
			{ fr: '`*.log: No such file`', en: '`*.log: No such file`' },
			{ fr: 'le premier fichier `.log` trouvé', en: 'the first `.log` file found' }
		],
		0,
		{
			fr: 'Sans correspondance, le motif reste littéral : c’est le shell qui remplace, la commande ne voit jamais l’étoile.',
			en: 'With no match the pattern stays literal: the shell does the replacing, the command never sees the star.'
		}
	),
	q(
		'facile',
		{
			fr: 'Combien de lignes imprime `printf \'%s\\n\' a b` ?',
			en: 'How many lines does `printf \'%s\\n\' a b` print?'
		},
		['2', '1', '3', '0'],
		0,
		{
			fr: 'Le format de `printf` est réutilisé pour chaque argument : une ligne par mot.',
			en: 'The `printf` format is reused for every argument: one line per word.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `x=1; echo $(x=2; echo $x) $x` ?', en: 'What does `x=1; echo $(x=2; echo $x) $x` print?' },
		['2 1', '2 2', '1 1', '1 2'],
		0,
		{
			fr: 'La substitution tourne dans un sous-shell : son `x` meurt avec elle, celui du shell est resté 1.',
			en: 'The substitution runs in a subshell: its `x` dies with it, the shell one is still 1.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `false && echo hi; echo $?` ?', en: 'What does `false && echo hi; echo $?` print?' },
		['1', '0', '2', '127'],
		0,
		{
			fr: '`;` ne réinitialise rien : `$?` est le statut de la liste `&&`, qui a échoué.',
			en: '`;` resets nothing: `$?` is the status of the `&&` list, which failed.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `v="a b"; printf \'[%s]\' $v` ?', en: 'What does `v="a b"; printf \'[%s]\' $v` print?' },
		['[a][b]', '[a b]', '[ab]', '[a] [b]'],
		0,
		{
			fr: 'Sans guillemets, `$v` est découpé en deux mots : `printf` applique son format deux fois.',
			en: 'Unquoted, `$v` is split into two words: `printf` applies its format twice.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que fait `{ echo hi }` ?', en: 'What does `{ echo hi }` do?' },
		[
			{ fr: 'une erreur de syntaxe', en: 'a syntax error' },
			{ fr: 'affiche `hi`', en: 'prints `hi`' },
			{ fr: 'affiche `hi` avec un avertissement', en: 'prints `hi` with a warning' },
			{ fr: 'n’affiche rien', en: 'prints nothing' }
		],
		0,
		{
			fr: 'Un groupe `{ … }` exige un `;` ou un retour à la ligne avant le `}` fermant : sans lui, le `}` est avalé comme argument.',
			en: 'A `{ … }` group needs a `;` or a newline before the closing `}`: without it the `}` is swallowed as an argument.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un fichier s’appelle `-n`. Quelle commande le supprime ?',
			en: 'A file is named `-n`. Which command deletes it?'
		},
		['rm -- -n', 'rm -n', "rm '-n'", 'rm -n --'],
		0,
		{
			fr: '`--` ferme la liste des options : sans lui, `-n` est lu comme une option et le fichier reste.',
			en: '`--` closes the option list: without it `-n` is read as an option and the file stays.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `x=1; x=2 true; echo $x` ?', en: 'What does `x=1; x=2 true; echo $x` print?' },
		['1', '2', 'une ligne vide', 'une erreur'],
		0,
		{
			fr: 'Une assignation devant une commande ne vit que dans son environnement : le `x` du shell reste 1.',
			en: 'An assignment in front of a command only lives in its environment: the shell `x` stays 1.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `true || echo a && echo b` ?', en: 'What does `true || echo a && echo b` print?' },
		['b', 'a', 'a b', 'rien'],
		0,
		{
			fr: '`||` et `&&` ont la même priorité et s’associent à gauche : `(true || echo a)` réussit, donc `echo b` tourne.',
			en: '`||` and `&&` share one precedence and associate left: `(true || echo a)` succeeds, so `echo b` runs.'
		},
		{ mono: true }
	)
];
