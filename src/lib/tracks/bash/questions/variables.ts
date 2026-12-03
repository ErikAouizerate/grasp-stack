import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `v=app; echo "$vsuffix"` ?', en: 'What does `v=app; echo "$vsuffix"` print?' },
		[
			{ fr: 'une ligne vide', en: 'an empty line' },
			'`appsuffix`',
			'`app`',
			{ fr: 'une erreur : `vsuffix` n’existe pas', en: 'an error: `vsuffix` does not exist' }
		],
		0,
		{
			fr: '`$vsuffix` est un seul nom de variable : pour coller un suffixe, il faut `${v}suffix`.',
			en: '`$vsuffix` is a single variable name: to glue a suffix on, you need `${v}suffix`.'
		}
	),
	q(
		'facile',
		{ fr: 'Que fait `v = 1` ?', en: 'What does `v = 1` do?' },
		[
			'`v: command not found`',
			{ fr: '`v` vaut `1`', en: '`v` holds `1`' },
			{ fr: '`v` vaut la chaîne vide', en: '`v` holds the empty string' },
			{ fr: 'une erreur de syntaxe', en: 'a syntax error' }
		],
		0,
		{
			fr: 'Un espace autour du `=` fait du premier mot une commande ordinaire : le shell cherche un programme nommé `v`.',
			en: 'A space around `=` turns the first word into an ordinary command: the shell looks for a program named `v`.'
		}
	),
	q(
		'facile',
		{ fr: 'Que vaut `v=app-2024-03; echo ${#v}` ?', en: 'What does `v=app-2024-03; echo ${#v}` print?' },
		['11', '10', '12', '3'],
		0,
		{
			fr: '`${#v}` compte les caractères de la valeur, tirets compris.',
			en: '`${#v}` counts the characters of the value, dashes included.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `v=app-2024-03; echo "${v%%-*}"` ?', en: 'What does `v=app-2024-03; echo "${v%%-*}"` print?' },
		['app', 'app-2024', '03', '2024-03'],
		0,
		{
			fr: '`%%` retire le plus long suffixe : tout ce qui suit le premier tiret disparaît, alors que `%` se serait arrêté au dernier.',
			en: '`%%` strips the longest suffix: everything after the first dash goes, where `%` would have stopped at the last one.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `a=(x y z); echo "${#a[@]}"` ?', en: 'What does `a=(x y z); echo "${#a[@]}"` print?' },
		['3', '9', '1', '5'],
		0,
		{
			fr: '`${#a[@]}` compte les éléments ; `${#a[0]}` donnerait la longueur d’un seul élément.',
			en: '`${#a[@]}` counts the elements; `${#a[0]}` would give the length of one element.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `v=""; echo "[${v:-d}] [${v-d}]"` ?', en: 'What does `v=""; echo "[${v:-d}] [${v-d}]"` print?' },
		['[d] []', '[] []', '[d] [d]', '[] [d]'],
		0,
		{
			fr: 'Le `:` couvre aussi la chaîne vide ; sans lui, `v` est renseignée et rien ne remplace.',
			en: 'The `:` also covers the empty string; without it `v` is set and nothing is substituted.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Avec `v=abc`, que renvoie `[ "$v"=x ]` ?', en: 'With `v=abc`, what does `[ "$v"=x ]` return?' },
		[
			{ fr: '`true` : un seul argument, `abc=x`, non vide', en: '`true`: one argument, `abc=x`, non-empty' },
			{ fr: '`false` : `abc` n’est pas `x`', en: '`false`: `abc` is not `x`' },
			{ fr: 'une erreur : `test` veut `=` isolé', en: 'an error: `test` wants `=` on its own' },
			{ fr: 'le code retour de la commande `x`', en: 'the exit status of the command `x`' }
		],
		0,
		{
			fr: 'Sans espaces, `"$v"=x` reste un mot unique : `test` sur un seul argument non vide est vrai, quelle que soit la valeur.',
			en: 'Without spaces, `"$v"=x` stays one word: `test` on a single non-empty argument is true, whatever the value.'
		}
	),
	q(
		'moyen',
		{ fr: 'Que vaut `v=app-2024-03; echo "${v##*-}"` ?', en: 'What does `v=app-2024-03; echo "${v##*-}"` print?' },
		['03', '2024-03', 'app', 'app-2024'],
		0,
		{
			fr: '`##` prend le plus long préfixe, donc coupe jusqu’au dernier tiret ; `#` se serait arrêté au premier.',
			en: '`##` takes the longest prefix, so it cuts up to the last dash; `#` would have stopped at the first one.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `x=1; bash -c \'echo $x\'` ?', en: 'What does `x=1; bash -c \'echo $x\'` print?' },
		[
			{ fr: 'une ligne vide', en: 'an empty line' },
			'`1`',
			{ fr: 'le texte `$x`', en: 'the text `$x`' },
			{ fr: 'une erreur : `x` n’est pas définie', en: 'an error: `x` is not set' }
		],
		0,
		{
			fr: 'Seules les variables exportées passent dans l’environnement d’un enfant : `x=1` reste interne au shell.',
			en: 'Only exported variables reach a child environment: `x=1` stays inside the shell.'
		}
	),
	q(
		'moyen',
		{ fr: 'Que vaut `v=banana; echo "${v/a/X}"` ?', en: 'What does `v=banana; echo "${v/a/X}"` print?' },
		['bXnana', 'bXnXnX', 'banana', 'Xanana'],
		0,
		{
			fr: 'Une seule barre remplace la première occurrence ; `//` les remplacerait toutes, et `/#` seulement en tête.',
			en: 'One slash replaces the first match; `//` would replace them all, and `/#` only at the start.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `a=(one two); echo "${#a[1]}"` ?', en: 'What does `a=(one two); echo "${#a[1]}"` print?' },
		['3', '2', '1', '6'],
		0,
		{
			fr: 'Sur un élément, `${#…}` donne sa longueur : `two` fait trois caractères, ce n’est pas un comptage d’éléments.',
			en: 'On one element, `${#…}` gives its length: `two` is three characters, this is not an element count.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `unset v; echo "${v:=d} [$v]"` ?', en: 'What does `unset v; echo "${v:=d} [$v]"` print?' },
		['d [d]', 'd []', '[] [d]', '[d] []'],
		0,
		{
			fr: '`:=` écrit la valeur de repli dans la variable en plus de l’afficher ; `:-` n’aurait rien assigné.',
			en: '`:=` writes the fallback into the variable as well as printing it; `:-` would have assigned nothing.'
		},
		{ mono: true }
	)
];
