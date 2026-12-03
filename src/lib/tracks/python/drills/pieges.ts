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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'La clause `if x` filtre toutes les valeurs falsy en une passe.',
			en: 'The `if x` clause filters every falsy value in one pass.'
		}
	})
];
