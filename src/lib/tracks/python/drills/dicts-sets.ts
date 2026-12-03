import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Fusionner deux dicts', en: 'Merge two dicts' },
		'def merge(defaults, overrides):',
		{ fr: 'Renvoie un nouveau dict où overrides écrase defaults.', en: 'Return a new dict where overrides wins over defaults.' },
		[
			['merge({"a": 1}, {"a": 2, "b": 3})', "{'a': 2, 'b': 3}"],
			['merge({}, {"a": 1})', "{'a': 1}"]
		],
		['return', '{**defaults,', '**overrides}'],
		['defaults.update(overrides)', '{defaults, overrides}', 'dict(defaults + overrides)'],
		{ fr: 'Le dépaquetage `**` crée un nouveau dict, sans muter les entrées.', en: 'The `**` unpacking builds a new dict without mutating the inputs.' },
		'return {**defaults, **overrides}'
	),
	d(
		'moyen',
		{ fr: 'Inverser un dict', en: 'Invert a dict' },
		'def invert(d):',
		{ fr: 'Échange clés et valeurs.', en: 'Swap keys and values.' },
		[
			['invert({"a": 1, "b": 2})', "{1: 'a', 2: 'b'}"],
			['invert({})', '{}']
		],
		['return', '{v: k', 'for k, v in', 'd.items()', '}'],
		['{k: v for v in d}', 'dict(reversed(d))', '{v: k for v in d}'],
		{ fr: 'Un dict comprehension peut inverser clés et valeurs ; `items()` est indispensable.', en: 'A dict comprehension can swap keys and values; `items()` is what makes it work.' },
		'return {v: k for k, v in d.items()}'
	),
	d(
		'moyen',
		{ fr: 'Valeur par défaut sans piège', en: 'Default value, no gotcha' },
		'def pick(d, key, default):',
		{ fr: 'Renvoie d[key] si la clé existe, sinon default (même si la valeur est 0 ou "").', en: 'Return d[key] if the key exists, otherwise default (even when the value is 0 or "").' },
		[
			['pick({"a": 0}, "a", 5)', '0'],
			['pick({}, "a", 5)', '5']
		],
		['return', 'd[key]', 'if key in d', 'else', 'default'],
		['d.get(key) or default', 'd.get(key, default)', 'd.pop(key, default)'],
		{ fr: '`d.get(key) or default` remplacerait aussi les valeurs falsy : tester la présence, pas la vérité.', en: '`d.get(key) or default` would also replace falsy values: test presence, not truthiness.' },
		'return d[key] if key in d else default'
	),
	d(
		'moyen',
		{ fr: 'Clés communes', en: 'Common keys' },
		'def common_keys(a, b):',
		{ fr: 'Renvoie les clés présentes dans les deux dicts, triées.', en: 'Return the keys present in both dicts, sorted.' },
		[
			['common_keys({"a": 1, "b": 2}, {"b": 3})', "['b']"],
			['common_keys({}, {"a": 1})', '[]']
		],
		['return', 'sorted(', 'a.keys()', '&', 'b.keys()', ')'],
		['for k in a if k in b', 'a.keys() + b.keys()', 'a.values() & b.values()'],
		{ fr: 'Les vues `keys()` sont ensemblistes : `&` fait l\'intersection sans boucle.', en: '`keys()` views are set-like: `&` intersects them without a loop.' },
		'return sorted(a.keys() & b.keys())'
	),
	d(
		'facile',
		{ fr: 'Différence symétrique', en: 'Symmetric difference' },
		'def exclusive(a, b):',
		{ fr: 'Renvoie les éléments présents dans un seul des deux sets.', en: 'Return the items present in only one of the two sets.' },
		[
			['exclusive({1, 2}, {2, 3})', '{1, 3}'],
			['exclusive(set(), {1})', '{1}']
		],
		['return', 'a ^ b'],
		['a - b', 'a | b', 'a & b'],
		{ fr: '`^` est la différence symétrique : union moins intersection.', en: '`^` is the symmetric difference: union minus intersection.' },
		'return a ^ b'
	),
	d(
		'moyen',
		{ fr: 'Compter par clé sans Counter', en: 'Count by key without Counter' },
		'def count(keys):',
		{ fr: 'Compte les occurrences de chaque clé et renvoie un dict.', en: 'Count the occurrences of each key and return a dict.' },
		[
			['count(["a", "b", "a"])', "{'a': 2, 'b': 1}"],
			['count([])', '{}']
		],
		['out', '=', '{}', '\n', 'for k in keys', ':', '\n', '    out[k]', '=', 'out.get(k, 0)', '+', '1', '\n', 'return', 'out'],
		['out[k] += 1', 'out.setdefault(k)', 'out[k] = 1'],
		{ fr: '`out.get(k, 0)` fournit la valeur de départ sans créer de clé inutile.', en: '`out.get(k, 0)` supplies the starting value without creating a stray key.' },
		'out = {}\nfor k in keys:\n    out[k] = out.get(k, 0) + 1\nreturn out'
	)
];
