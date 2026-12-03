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
	})
];
