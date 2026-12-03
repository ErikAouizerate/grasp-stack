import { d } from './helpers.ts';

export const drills = [
	d(
		'moyen',
		{ fr: 'Copie profonde', en: 'Deep copy' },
		'def clone(matrix):',
		{ fr: 'Renvoie une copie indépendante, y compris des sous-listes.', en: 'Return an independent copy, inner lists included.' },
		[
			['clone([[1], [2]])[0].append(9)', 'la matrice d\'origine est intacte'],
			['clone([])', '[]']
		],
		['return', 'deepcopy(', 'matrix', ')'],
		['matrix[:]', 'list(matrix)', 'matrix.copy()'],
		{ fr: 'Les trois autres ne copient que le premier niveau : les listes internes restent partagées.', en: 'The other three copy only the first level: the inner lists stay shared.' },
		'return deepcopy(matrix)'
	),
	d(
		'facile',
		{ fr: 'Comparer deux floats', en: 'Comparing two floats' },
		'def same(a, b):',
		{ fr: 'Teste l\'égalité à la tolérance près.', en: 'Test equality within a tolerance.' },
		[
			['same(0.1 + 0.2, 0.3)', 'True'],
			['same(1.0, 2.0)', 'False']
		],
		['return', 'math.isclose(', 'a,', 'b', ')'],
		['a == b', 'round(a) == round(b)', 'abs(a - b)'],
		{ fr: 'Les flottants binaires ne sont pas exacts : `isclose` compare avec une tolérance.', en: 'Binary floats are not exact: `isclose` compares with a tolerance.' },
		'return math.isclose(a, b)'
	),
	d(
		'moyen',
		{ fr: 'Conversion avec repli', en: 'Conversion with a fallback' },
		'def to_float(s):',
		{ fr: 'Convertit en float, ou renvoie None si la chaîne est invalide.', en: 'Convert to float, or return None if the string is invalid.' },
		[
			['to_float("3.5")', '3.5'],
			['to_float("abc")', 'None']
		],
		['try', ':', '\n', '    return', 'float(s)', '\n', 'except ValueError', ':', '\n', '    return', 'None'],
		['if s.isdigit(): return float(s)', 'return float(s)', 'except: return 0'],
		{ fr: 'On attrape l\'exception précise (`ValueError`), pas un `except` nu.', en: 'Catch the specific exception (`ValueError`), not a bare `except`.' },
		'try:\n    return float(s)\nexcept ValueError:\n    return None'
	),
	d(
		'facile',
		{ fr: 'Compter les valeurs distinctes', en: 'Counting distinct values' },
		'def distinct_count(xs):',
		{ fr: 'Renvoie le nombre de valeurs différentes.', en: 'Return the number of distinct values.' },
		[
			['distinct_count([1, 1, 2])', '2'],
			['distinct_count([])', '0']
		],
		['return', 'len(', '{x for x in xs}', ')'],
		['len(set(xs))', 'len(xs)', 'xs.count(x)'],
		{ fr: 'Un set comprehension déduplique directement ; `len(set(xs))` est équivalent ici.', en: 'A set comprehension deduplicates in one go; `len(set(xs))` is equivalent here.' },
		'return len({x for x in xs})'
	),
	d(
		'moyen',
		{ fr: 'Accès imbriqué sûr', en: 'Safe nested access' },
		'def deep_get(d):',
		{ fr: 'Renvoie d["a"]["b"], ou None si un niveau manque.', en: 'Return d["a"]["b"], or None if a level is missing.' },
		[
			['deep_get({"a": {"b": 1}})', '1'],
			['deep_get({})', 'None']
		],
		['return', 'd.get("a", {})', '.get("b")'],
		['d["a"]["b"]', 'd.get("a")["b"]', 'd["a"].get("b", None)'],
		{ fr: '`get("a", {})` fournit un dict vide pour chaîner le second `get` sans erreur.', en: '`get("a", {})` hands back an empty dict so the second `get` chains without an error.' },
		'return d.get("a", {}).get("b")'
	),
	d(
		'facile',
		{ fr: 'Division sûre', en: 'Safe division' },
		'def safe_div(a, b):',
		{ fr: 'Renvoie a / b, ou None si b vaut 0.', en: 'Return a / b, or None if b is 0.' },
		[
			['safe_div(1, 2)', '0.5'],
			['safe_div(1, 0)', 'None']
		],
		['return', 'a / b', 'if b', 'else', 'None'],
		['a / b', 'if not b: return 0', 'b and a / b'],
		{ fr: 'Un `if` explicite évite de confondre 0 avec les autres valeurs falsy.', en: 'An explicit `if` keeps 0 from being confused with the other falsy values.' },
		'return a / b if b else None'
	),
	d(
		'facile',
		{ fr: 'Nettoyer une liste', en: 'Cleaning a list' },
		'def compact(xs):',
		{ fr: 'Retire les valeurs falsy (None, 0, "", []).', en: 'Drop falsy values (None, 0, "", []).' },
		[
			['compact([0, 1, None, 2])', '[1, 2]'],
			['compact([])', '[]']
		],
		['return', '[x', 'for x in xs', 'if x', ']'],
		['filter(xs)', '[x for x in xs if x is not None]', 'xs.remove(0)'],
		{ fr: 'La clause `if x` filtre toutes les valeurs falsy en une passe.', en: 'The `if x` clause filters every falsy value in one pass.' },
		'return [x for x in xs if x]'
	)
];
