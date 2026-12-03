import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Fusionner deux dicts', en: 'Merge two dicts' },
		signature: 'def merge(defaults, overrides):',
		prompt: {
			fr: 'Renvoie un nouveau dict où overrides écrase defaults.',
			en: 'Return a new dict where overrides wins over defaults.'
		},
		examples: [
			['merge({"a": 1}, {"a": 2, "b": 3})', "{'a': 2, 'b': 3}"],
			['merge({}, {"a": 1})', "{'a': 1}"]
		],
		solution: 'return {**defaults, **overrides}',
		hints: [
			{
				fr: 'Les clés propres à chaque source survivent, celles de la seconde écrasent les mêmes clés.',
				en: 'The keys of each source survive, those of the second overwrite the shared ones.'
			},
			{
				fr: 'Le dépaquetage `**`, appliqué deux fois dans un même littéral de dict.',
				en: 'The `**` unpacking, applied twice inside one dict literal.'
			}
		],
		why: {
			fr: 'Le dépaquetage `**` crée un nouveau dict, sans muter les entrées.',
			en: 'The `**` unpacking builds a new dict without mutating the inputs.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Inverser un dict', en: 'Invert a dict' },
		signature: 'def invert(d):',
		prompt: { fr: 'Échange clés et valeurs.', en: 'Swap keys and values.' },
		examples: [
			['invert({"a": 1, "b": 2})', "{1: 'a', 2: 'b'}"],
			['invert({})', '{}']
		],
		solution: 'return {v: k for k, v in d.items()}',
		hints: [
			{
				fr: "Les valeurs deviennent les clés : le sens de lecture du dict s'inverse complètement.",
				en: 'Values become the keys: the dict now reads in the opposite direction.'
			},
			{
				fr: "Une compréhension de dict plutôt qu'une boucle, et `items` pour les couples.",
				en: 'A dict comprehension rather than a loop, and `items` for the pairs.'
			}
		],
		why: {
			fr: 'Un dict comprehension peut inverser clés et valeurs ; `items()` est indispensable.',
			en: 'A dict comprehension can swap keys and values; `items()` is what makes it work.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Valeur par défaut sans piège', en: 'Default value, no gotcha' },
		signature: 'def pick(d, key, default):',
		prompt: {
			fr: 'Renvoie d[key] si la clé existe, sinon default (même si la valeur est 0 ou "").',
			en: 'Return d[key] if the key exists, otherwise default (even when the value is 0 or "").'
		},
		examples: [
			['pick({"a": 0}, "a", 5)', '0'],
			['pick({}, "a", 5)', '5']
		],
		solution: 'return d[key] if key in d else default',
		hints: [
			{
				fr: 'Une valeur `0` ou `""` est une vraie réponse : ne la confonds pas avec une clé absente.',
				en: 'A value of `0` or `""` is a real answer: do not mistake it for a missing key.'
			},
			{
				fr: "`in` teste la présence, l'accès par crochets lit la valeur.",
				en: '`in` tests presence, the bracket access reads the value.'
			}
		],
		why: {
			fr: '`d.get(key) or default` remplacerait aussi les valeurs falsy : tester la présence, pas la vérité.',
			en: '`d.get(key) or default` would also replace falsy values: test presence, not truthiness.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Clés communes', en: 'Common keys' },
		signature: 'def common_keys(a, b):',
		prompt: {
			fr: 'Renvoie les clés présentes dans les deux dicts, triées.',
			en: 'Return the keys present in both dicts, sorted.'
		},
		examples: [
			['common_keys({"a": 1, "b": 2}, {"b": 3})', "['b']"],
			['common_keys({}, {"a": 1})', '[]']
		],
		solution: 'return sorted(a.keys() & b.keys())',
		hints: [
			{
				fr: "Le résultat doit être ordonné, et une clé absente d'un des deux dicts est écartée.",
				en: 'The result must be ordered, and a key missing from either dict is left out.'
			},
			{
				fr: 'Les vues `keys` se croisent avec `&`, puis `sorted` range le tout.',
				en: 'The `keys` views intersect with `&`, then `sorted` orders the whole thing.'
			}
		],
		why: {
			fr: "Les vues `keys()` sont ensemblistes : `&` fait l'intersection sans boucle.",
			en: '`keys()` views are set-like: `&` intersects them without a loop.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Différence symétrique', en: 'Symmetric difference' },
		signature: 'def exclusive(a, b):',
		prompt: {
			fr: 'Renvoie les éléments présents dans un seul des deux sets.',
			en: 'Return the items present in only one of the two sets.'
		},
		examples: [
			['exclusive({1, 2}, {2, 3})', '{1, 3}'],
			['exclusive(set(), {1})', '{1}']
		],
		solution: 'return a ^ b',
		hints: [
			{
				fr: 'Les éléments présents des deux côtés sont à écarter, pas à garder.',
				en: 'Items present on both sides must be dropped, not kept.'
			},
			{
				fr: 'Un opérateur unique, `^`, appliqué directement aux deux sets.',
				en: 'One operator alone, `^`, applied straight to the two sets.'
			}
		],
		why: {
			fr: '`^` est la différence symétrique : union moins intersection.',
			en: '`^` is the symmetric difference: union minus intersection.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Compter par clé sans Counter', en: 'Count by key without Counter' },
		signature: 'def count(keys):',
		prompt: {
			fr: 'Compte les occurrences de chaque clé et renvoie un dict.',
			en: 'Count the occurrences of each key and return a dict.'
		},
		examples: [
			['count(["a", "b", "a"])', "{'a': 2, 'b': 1}"],
			['count([])', '{}']
		],
		solution: 'out = {}\nfor k in keys:\n    out[k] = out.get(k, 0) + 1\nreturn out',
		hints: [
			{
				fr: "Une clé vue pour la première fois n'a pas encore de compte : la boucle part de zéro.",
				en: 'A key seen for the first time has no count yet: the loop starts from zero.'
			},
			{
				fr: 'Un dict vide rempli dans une boucle, avec `get` et une valeur de repli.',
				en: 'An empty dict filled in a loop, with `get` and a fallback value.'
			}
		],
		why: {
			fr: '`out.get(k, 0)` fournit la valeur de départ sans créer de clé inutile.',
			en: '`out.get(k, 0)` supplies the starting value without creating a stray key.'
		}
	})
];
