import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'moyen',
		title: { fr: 'Copie profonde', en: 'Deep copy' },
		signature: 'def clone(matrix):',
		prompt: {
			fr: 'Renvoie une copie indépendante, y compris des sous-listes.',
			en: 'Return an independent copy, inner lists included.'
		},
		examples: [
			['clone([[1], [2]])[0].append(9)', "la matrice d'origine est intacte"],
			['clone([])', '[]']
		],
		solution: 'return deepcopy(matrix)',
		hints: [
			{
				fr: "Une copie de surface laisse les listes internes partagées : il faut descendre d'un niveau de plus.",
				en: 'A shallow copy leaves the inner lists shared: the copy has to go one level deeper.'
			},
			{
				fr: '`copy.deepcopy` copie récursivement, là où `list(...)` et `[:]` restent en surface.',
				en: '`copy.deepcopy` copies recursively, where `list(...)` and `[:]` stay shallow.'
			}
		],
		why: {
			fr: 'Les trois autres ne copient que le premier niveau : les listes internes restent partagées.',
			en: 'The other three copy only the first level: the inner lists stay shared.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Comparer deux floats', en: 'Comparing two floats' },
		signature: 'def same(a, b):',
		prompt: { fr: "Teste l'égalité à la tolérance près.", en: 'Test equality within a tolerance.' },
		examples: [
			['same(0.1 + 0.2, 0.3)', 'True'],
			['same(1.0, 2.0)', 'False']
		],
		solution: 'return math.isclose(a, b)',
		hints: [
			{
				fr: '`0.1 + 0.2` ne fait pas exactement `0.3` en binaire : une égalité stricte dirait `False` ici.',
				en: '`0.1 + 0.2` is not exactly `0.3` in binary: a strict equality would say `False` here.'
			},
			{
				fr: '`math.isclose` compare à une tolérance relative, sans constante à choisir à la main.',
				en: '`math.isclose` compares within a relative tolerance, with no constant to choose by hand.'
			}
		],
		why: {
			fr: 'Les flottants binaires ne sont pas exacts : `isclose` compare avec une tolérance.',
			en: 'Binary floats are not exact: `isclose` compares with a tolerance.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Conversion avec repli', en: 'Conversion with a fallback' },
		signature: 'def to_float(s):',
		prompt: {
			fr: 'Convertit en float, ou renvoie None si la chaîne est invalide.',
			en: 'Convert to float, or return None if the string is invalid.'
		},
		examples: [
			['to_float("3.5")', '3.5'],
			['to_float("abc")', 'None']
		],
		solution: 'try:\n    return float(s)\nexcept ValueError:\n    return None',
		hints: [
			{
				fr: "Une chaîne invalide lève au lieu de rendre une valeur : le corps doit l'attraper au lieu de la laisser remonter.",
				en: 'An invalid string raises instead of returning a value: the body must catch it rather than let it out.'
			},
			{
				fr: '`try` autour de `float(s)`, `except ValueError` pour renvoyer `None`.',
				en: '`try` around `float(s)`, `except ValueError` to return `None`.'
			}
		],
		why: {
			fr: "On attrape l'exception précise (`ValueError`), pas un `except` nu.",
			en: 'Catch the specific exception (`ValueError`), not a bare `except`.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Compter les valeurs distinctes', en: 'Counting distinct values' },
		signature: 'def distinct_count(xs):',
		prompt: {
			fr: 'Renvoie le nombre de valeurs différentes.',
			en: 'Return the number of distinct values.'
		},
		examples: [
			['distinct_count([1, 1, 2])', '2'],
			['distinct_count([])', '0']
		],
		solution: 'return len({x for x in xs})',
		hints: [
			{
				fr: "Compter les doublons un par un est inutile : l'unicité d'abord, le comptage ensuite.",
				en: 'Counting duplicates one by one is pointless: uniqueness first, counting after.'
			},
			{
				fr: "Un `set` construit en compréhension, puis `len` dessus : la liste vide tombe d'elle-même.",
				en: 'A `set` built by a comprehension, then `len` on it: the empty list falls out by itself.'
			}
		],
		why: {
			fr: 'Un set comprehension déduplique directement ; `len(set(xs))` est équivalent ici.',
			en: 'A set comprehension deduplicates in one go; `len(set(xs))` is equivalent here.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Accès imbriqué sûr', en: 'Safe nested access' },
		signature: 'def deep_get(d):',
		prompt: {
			fr: 'Renvoie d["a"]["b"], ou None si un niveau manque.',
			en: 'Return d["a"]["b"], or None if a level is missing.'
		},
		examples: [
			['deep_get({"a": {"b": 1}})', '1'],
			['deep_get({})', 'None']
		],
		solution: 'return d.get("a", {}).get("b")',
		hints: [
			{
				fr: 'Le premier niveau peut manquer : la lecture du second doit rester possible même sans lui.',
				en: 'The first level may be missing: reading the second must still work without it.'
			},
			{
				fr: '`dict.get` accepte une valeur par défaut : passe `{}` pour enchaîner le second `get`.',
				en: '`dict.get` takes a default value: pass `{}` so a second `get` can chain on it.'
			}
		],
		why: {
			fr: '`get("a", {})` fournit un dict vide pour chaîner le second `get` sans erreur.',
			en: '`get("a", {})` hands back an empty dict so the second `get` chains without an error.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Division sûre', en: 'Safe division' },
		signature: 'def safe_div(a, b):',
		prompt: { fr: 'Renvoie a / b, ou None si b vaut 0.', en: 'Return a / b, or None if b is 0.' },
		examples: [
			['safe_div(1, 2)', '0.5'],
			['safe_div(1, 0)', 'None']
		],
		solution: 'return a / b if b else None',
		hints: [
			{
				fr: "Une division par zéro lève au lieu de rendre une valeur : le test doit passer avant l'opération.",
				en: 'A division by zero raises instead of returning a value: the test has to run before the operation.'
			},
			{
				fr: "Une expression conditionnelle sur `b`, et l'opérateur `/` pour garder les décimales.",
				en: 'A conditional expression on `b`, and the `/` operator to keep the decimals.'
			}
		],
		why: {
			fr: 'Un `if` explicite évite de confondre 0 avec les autres valeurs falsy.',
			en: 'An explicit `if` keeps 0 from being confused with the other falsy values.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Nettoyer une liste', en: 'Cleaning a list' },
		signature: 'def compact(xs):',
		prompt: {
			fr: 'Retire les valeurs falsy (None, 0, "", []).',
			en: 'Drop falsy values (None, 0, "", []).'
		},
		examples: [
			['compact([0, 1, None, 2])', '[1, 2]'],
			['compact([])', '[]']
		],
		solution: 'return [x for x in xs if x]',
		hints: [
			{
				fr: 'Aucune valeur à comparer une par une : en Python, le vide et le zéro sont déjà faux dans un test.',
				en: 'No value to compare one by one: in Python, emptiness and zero are already false in a test.'
			},
			{
				fr: 'Une compréhension de liste dont la clause de filtre est la valeur elle-même.',
				en: 'A list comprehension whose filter clause is the value itself.'
			}
		],
		why: {
			fr: 'La clause `if x` filtre toutes les valeurs falsy en une passe.',
			en: 'The `if x` clause filters every falsy value in one pass.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Attraper juste ce qu’il faut', en: 'Catch just enough' },
		signature: 'def parse(raw):',
		prompt: {
			fr: 'Renvoie l’entier contenu dans raw, ou None quand la conversion est impossible. Un raw qui n’est pas du texte doit lever.',
			en: 'Return the integer inside raw, or None when the conversion is impossible. A raw that is not text must raise.'
		},
		examples: [
			['parse("42")', '42'],
			['parse("4x")', 'None'],
			['parse(None)', 'TypeError']
		],
		solution: 'try:\n    return int(raw)\nexcept ValueError:\n    return None',
		hints: [
			{
				fr: 'Un texte invalide et une valeur du mauvais type ne sont pas la même erreur : une seule des deux doit être absorbée.',
				en: 'An invalid text and a wrong-typed value are not the same error: only one of them should be swallowed.'
			},
			{
				fr: '`int` lève `ValueError` sur un texte mal formé et `TypeError` sur `None` : nomme seulement la première.',
				en: '`int` raises `ValueError` on a malformed text and `TypeError` on `None`: name only the first.'
			}
		],
		why: {
			fr: '`except Exception` rendrait `None` sur une entrée `None` et cacherait le bug : une exception attrapée est une exception nommée.',
			en: '`except Exception` would return `None` for a `None` input and hide the bug: an exception you catch is one you name.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Exception maison', en: 'Home-made exception' },
		signature: 'class AgeInvalide(ValueError):',
		prompt: {
			fr: 'Fais que `str(AgeInvalide("4x"))` rende `age invalide: 4x`.',
			en: 'Make `str(AgeInvalide("4x"))` return `age invalide: 4x`.'
		},
		examples: [
			['str(AgeInvalide("4x"))', "'age invalide: 4x'"],
			['isinstance(AgeInvalide("1"), ValueError)', 'True']
		],
		solution: 'def __init__(self, raw):\n    super().__init__(f"age invalide: {raw}")',
		hints: [
			{
				fr: 'Le message se construit à la création : il dépend de la valeur refusée.',
				en: 'The message is built at creation: it depends on the rejected value.'
			},
			{
				fr: 'Surcharge `__init__` et passe le texte à `super().__init__`, que `str` relira.',
				en: 'Override `__init__` and hand the text to `super().__init__`, which `str` reads back.'
			}
		],
		why: {
			fr: '`str` d’une exception vient de ses `args` : `super().__init__(message)` est ce qui rend le message lisible.',
			en: 'An exception’s `str` comes from its `args`: `super().__init__(message)` is what makes the message readable.'
		}
	}),
	d({
		level: 'difficile',
		tags: ['new'],
		title: { fr: 'Groupe d’exceptions', en: 'Exception group' },
		signature: 'def count_errors(group):',
		prompt: {
			fr: 'Renvoie le nombre de ValueError contenues dans un ExceptionGroup reçu en argument.',
			en: 'Return how many ValueErrors an ExceptionGroup argument contains.'
		},
		examples: [
			['count_errors(ExceptionGroup("g", [ValueError(1), ValueError(2), TypeError(3)]))', '2'],
			['count_errors(ExceptionGroup("g", [TypeError(1)]))', '0']
		],
		solution:
			'found = 0\ntry:\n    raise group\nexcept* TypeError:\n    pass\nexcept* ValueError as errors:\n    found = len(errors.exceptions)\nreturn found',
		hints: [
			{
				fr: 'Un groupe se découpe par type : `except ValueError` ne voit pas ce qu’il contient, la variante étoilée oui.',
				en: 'A group splits by type: `except ValueError` does not see inside it, the starred variant does.'
			},
			{
				fr: '`except* TypeError` d’abord pour vider ce qui ne t’intéresse pas, puis `except* ValueError`, dont l’objet expose `exceptions`.',
				en: '`except* TypeError` first to drain what you do not want, then `except* ValueError`, whose object exposes `exceptions`.'
			}
		],
		why: {
			fr: '`except*` exécute un bloc par sous-groupe ; une erreur que personne ne traite resterait dans le groupe et remonterait à l’appelant.',
			en: '`except*` runs one block per subgroup; an error nobody handles would stay in the group and propagate to the caller.'
		}
	})
];
