import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Somme variadique', en: 'Variadic sum' },
		signature: 'def total(*args):',
		prompt: {
			fr: 'Renvoie la somme de tous les arguments passés.',
			en: 'Return the sum of every argument passed in.'
		},
		examples: [
			['total(1, 2, 3)', '6'],
			['total()', '0']
		],
		solution: 'return sum(args)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: "`*args` est déjà un tuple : `sum(args)` suffit, `sum` gère l'absence d'argument.",
			en: '`*args` is already a tuple: `sum(args)` is enough, and `sum` handles the empty call.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Fabrique de fonction', en: 'Function factory' },
		signature: 'def make_adder(n):',
		prompt: {
			fr: 'Renvoie une fonction qui ajoute n à son argument.',
			en: 'Return a function that adds n to its argument.'
		},
		examples: [
			['add3 = make_adder(3); add3(4)', '7'],
			['make_adder(0)(5)', '5']
		],
		solution: 'return lambda x: x + n',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: "La lambda capture `n` dans sa portée englobante : c'est une closure.",
			en: "The lambda captures `n` from its enclosing scope: that's a closure."
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Argument mutable maîtrisé', en: 'Mutable argument handled right' },
		signature: 'def append_safe(x, acc=None):',
		prompt: {
			fr: "Ajoute x à acc et renvoie la liste, sans partager l'état entre les appels.",
			en: 'Append x to acc and return the list, without sharing state between calls.'
		},
		examples: [
			['append_safe(1)', '[1]'],
			['append_safe(2)', '[2]']
		],
		solution: 'acc = [] if acc is None else acc\nacc.append(x)\nreturn acc',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`None` sert de sentinelle : une nouvelle liste est créée à chaque appel sans argument.',
			en: '`None` acts as a sentinel: a fresh list is built on every call with no argument.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Dataclass figée', en: 'Frozen dataclass' },
		signature: '',
		prompt: {
			fr: 'Déclare un Point immuable, avec deux champs entiers x et y.',
			en: 'Declare an immutable Point with two integer fields, x and y.'
		},
		examples: [
			['Point(1, 2).x', '1'],
			['Point(1, 2).x = 3', 'FrozenInstanceError']
		],
		solution: '@dataclass(frozen=True)\nclass Point:\n    x: int\n    y: int',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`frozen=True` génère `__init__`, `__repr__`, `__eq__` et bloque les affectations.',
			en: '`frozen=True` generates `__init__`, `__repr__`, `__eq__` and blocks assignment.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Propriété calculée', en: 'Computed property' },
		signature: 'class Rect:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h',
		prompt: {
			fr: 'Expose une propriété `area` qui vaut largeur × hauteur.',
			en: 'Expose an `area` property equal to width × height.'
		},
		examples: [
			['Rect(3, 4).area', '12'],
			['Rect(3, 4).area = 1', 'AttributeError']
		],
		solution: '@property\ndef area(self):\n    return self.w * self.h',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`@property` donne un accès comme un attribut, mais exécute du code.',
			en: '`@property` gives attribute-style access, but runs code.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Mémoïsation', en: 'Memoization' },
		signature: '',
		prompt: {
			fr: 'Calcule Fibonacci récursivement, avec un cache automatique.',
			en: 'Compute Fibonacci recursively with an automatic cache.'
		},
		examples: [
			['fib(10)', '55'],
			['fib(0)', '0']
		],
		solution:
			'@lru_cache(maxsize=None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`lru_cache` mémorise les résultats par arguments : la récursion devient linéaire.',
			en: '`lru_cache` stores results per argument set: the recursion turns linear.'
		}
	})
];
