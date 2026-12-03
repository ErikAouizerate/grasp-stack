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
			{
				fr: "Un nombre variable d'arguments à additionner, et zéro argument doit rendre zéro : aucune boucle à écrire.",
				en: 'A variable number of arguments to add up, and zero arguments must give zero: no loop to write.'
			},
			{
				fr: 'Le paramètre étoilé te donne déjà une séquence : `sum` se charge de la réduire.',
				en: 'The starred parameter already gives you a sequence: `sum` does the reducing.'
			}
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
			{
				fr: 'Rien ne se calcule maintenant : tu rends un objet appelable qui garde `n` sous la main.',
				en: 'Nothing is computed now: you hand back a callable that keeps `n` at hand.'
			},
			{
				fr: 'Le mot-clé `lambda` crée la fonction en une expression, dans le corps de `make_adder`.',
				en: 'The `lambda` keyword builds the function as one expression, inside `make_adder`.'
			}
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
			{
				fr: 'Deux appels sans second argument ne doivent rien partager : la liste de départ se choisit à chaque appel.',
				en: 'Two calls with no second argument must share nothing: the starting list is chosen per call.'
			},
			{
				fr: "Teste `acc is None` pour poser une liste neuve, puis `list.append` l'allonge sur place.",
				en: 'Test `acc is None` to plant a fresh list, then `list.append` grows it in place.'
			}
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
			{
				fr: 'La classe reste vide de méthodes : les champs déclarés et leur immuabilité font tout le travail.',
				en: 'The class stays free of methods: the declared fields and their immutability do the work.'
			},
			{
				fr: 'Décore la classe avec `dataclass` et son drapeau `frozen`, puis annote les deux champs `int`.',
				en: 'Decorate the class with `dataclass` and its `frozen` flag, then annotate both fields `int`.'
			}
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
			{
				fr: "Rien n'est stocké : `Rect(3, 4).area` doit recalculer à chaque lecture, sans parenthèses à l'appel.",
				en: 'Nothing is stored: `Rect(3, 4).area` must recompute on every read, with no call parentheses.'
			},
			{
				fr: "Place `@property` sur une méthode qui ne prend que `self` : l'accès déclenchera le calcul.",
				en: 'Put `@property` on a method that takes only `self`: the access will run the computation.'
			}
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
			{
				fr: "La récursion est la bonne idée : ce sont les appels répétés aux mêmes valeurs qu'il faut supprimer.",
				en: 'The recursion is the right idea: what you remove is the repeated calls on the same values.'
			},
			{
				fr: 'Un décorateur de `functools` garde les résultats déjà vus : `lru_cache`, avec une taille illimitée.',
				en: 'A `functools` decorator keeps the results already seen: `lru_cache`, with no size limit.'
			}
		],
		why: {
			fr: '`lru_cache` mémorise les résultats par arguments : la récursion devient linéaire.',
			en: '`lru_cache` stores results per argument set: the recursion turns linear.'
		}
	})
];
