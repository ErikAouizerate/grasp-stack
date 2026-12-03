import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Somme variadique', en: 'Variadic sum' },
		'def total(*args):',
		{ fr: 'Renvoie la somme de tous les arguments passés.', en: 'Return the sum of every argument passed in.' },
		[
			['total(1, 2, 3)', '6'],
			['total()', '0']
		],
		['return', 'sum(args)'],
		['args.sum()', 'sum(*args)', 'total(args)'],
		{ fr: '`*args` est déjà un tuple : `sum(args)` suffit, `sum` gère l\'absence d\'argument.', en: '`*args` is already a tuple: `sum(args)` is enough, and `sum` handles the empty call.' },
		'return sum(args)'
	),
	d(
		'moyen',
		{ fr: 'Fabrique de fonction', en: 'Function factory' },
		'def make_adder(n):',
		{ fr: 'Renvoie une fonction qui ajoute n à son argument.', en: 'Return a function that adds n to its argument.' },
		[
			['add3 = make_adder(3); add3(4)', '7'],
			['make_adder(0)(5)', '5']
		],
		['return', 'lambda x:', 'x + n'],
		['lambda x: x + 3', 'def add(x): return x + n', 'return n'],
		{ fr: 'La lambda capture `n` dans sa portée englobante : c\'est une closure.', en: 'The lambda captures `n` from its enclosing scope: that\'s a closure.' },
		'return lambda x: x + n'
	),
	d(
		'difficile',
		{ fr: 'Argument mutable maîtrisé', en: 'Mutable argument handled right' },
		'def append_safe(x, acc=None):',
		{ fr: 'Ajoute x à acc et renvoie la liste, sans partager l\'état entre les appels.', en: 'Append x to acc and return the list, without sharing state between calls.' },
		[
			['append_safe(1)', '[1]'],
			['append_safe(2)', '[2]']
		],
		['acc', '=', '[] if acc is None else acc', '\n', 'acc.append(x)', '\n', 'return', 'acc'],
		['acc = acc or []', 'acc = []', 'if not acc: acc = []'],
		{ fr: '`None` sert de sentinelle : une nouvelle liste est créée à chaque appel sans argument.', en: '`None` acts as a sentinel: a fresh list is built on every call with no argument.' },
		'acc = [] if acc is None else acc\nacc.append(x)\nreturn acc'
	),
	d(
		'moyen',
		{ fr: 'Dataclass figée', en: 'Frozen dataclass' },
		'',
		{ fr: 'Déclare un Point immuable, avec deux champs entiers x et y.', en: 'Declare an immutable Point with two integer fields, x and y.' },
		[
			['Point(1, 2).x', '1'],
			['Point(1, 2).x = 3', 'FrozenInstanceError']
		],
		['@dataclass(frozen=True)', '\n', 'class Point:', '\n', '    x: int', '\n', '    y: int'],
		['@dataclass', 'class Point:', 'x = int'],
		{ fr: '`frozen=True` génère `__init__`, `__repr__`, `__eq__` et bloque les affectations.', en: '`frozen=True` generates `__init__`, `__repr__`, `__eq__` and blocks assignment.' },
		'@dataclass(frozen=True)\nclass Point:\n    x: int\n    y: int'
	),
	d(
		'moyen',
		{ fr: 'Propriété calculée', en: 'Computed property' },
		'class Rect:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h',
		{ fr: 'Expose une propriété `area` qui vaut largeur × hauteur.', en: 'Expose an `area` property equal to width × height.' },
		[
			['Rect(3, 4).area', '12'],
			['Rect(3, 4).area = 1', 'AttributeError']
		],
		['@property', '\n', 'def area(self):', '\n', '    return self.w * self.h'],
		['@staticmethod', 'def area():', 'self.area = self.w * self.h'],
		{ fr: '`@property` donne un accès comme un attribut, mais exécute du code.', en: '`@property` gives attribute-style access, but runs code.' },
		'@property\ndef area(self):\n    return self.w * self.h'
	),
	d(
		'difficile',
		{ fr: 'Mémoïsation', en: 'Memoization' },
		'',
		{ fr: 'Calcule Fibonacci récursivement, avec un cache automatique.', en: 'Compute Fibonacci recursively with an automatic cache.' },
		[
			['fib(10)', '55'],
			['fib(0)', '0']
		],
		['@lru_cache(maxsize=None)', '\n', 'def fib(n):', '\n', '    return n if n < 2 else fib(n - 1) + fib(n - 2)'],
		['@cacheable', '@memoize', 'def fib(n): return n'],
		{ fr: '`lru_cache` mémorise les résultats par arguments : la récursion devient linéaire.', en: '`lru_cache` stores results per argument set: the recursion turns linear.' },
		'@lru_cache(maxsize=None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)'
	)
];
