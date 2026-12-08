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
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Repr lisible', en: 'Readable repr' },
		signature: 'class Money:\n    def __init__(self, cents):\n        self.cents = cents',
		prompt: {
			fr: 'Fais que `Money(1200)` s’affiche `Money(1200)`.',
			en: 'Make `Money(1200)` display as `Money(1200)`.'
		},
		examples: [
			['Money(1200)', 'Money(1200)'],
			['repr(Money(0))', "'Money(0)'"]
		],
		solution: 'def __repr__(self):\n    return f"Money({self.cents})"',
		hints: [
			{
				fr: 'La console affiche `repr`, pas `str` : c’est la méthode qui décrit l’objet qu’il faut écrire.',
				en: 'The console prints `repr`, not `str`: the method that describes the object is the one to write.'
			},
			{
				fr: '`__repr__` sur la classe, qui rend une chaîne construite avec le montant.',
				en: '`__repr__` on the class, returning a string built from the amount.'
			}
		],
		why: {
			fr: '`repr` doit rendre du code relisible : sans `__str__`, `str()` retombe sur `__repr__`.',
			en: '`repr` must return re-readable code: without `__str__`, `str()` falls back to `__repr__`.'
		}
	}),
	d({
		level: 'difficile',
		tags: ['new'],
		title: { fr: 'Hashable après `__eq__`', en: 'Hashable after `__eq__`' },
		signature:
			'class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __eq__(self, other):\n        return (self.x, self.y) == (other.x, other.y)',
		prompt: {
			fr: 'Rends Point utilisable comme clé de set, en accord avec son égalité.',
			en: 'Make Point usable as a set key, consistent with its equality.'
		},
		examples: [
			['len({Point(1, 2), Point(1, 2)})', '1'],
			['hash(Point(1, 2)) == hash(Point(1, 2))', 'True']
		],
		solution: 'def __hash__(self):\n    return hash((self.x, self.y))',
		hints: [
			{
				fr: 'Définir `__eq__` met `__hash__` à `None` : les sets refusent alors l’objet.',
				en: 'Defining `__eq__` sets `__hash__` to `None`: sets then refuse the object.'
			},
			{
				fr: 'Hache un tuple des mêmes champs que `__eq__`, pour que deux objets égaux aient le même hash.',
				en: 'Hash a tuple of the same fields as `__eq__`, so that two equal objects share a hash.'
			}
		],
		why: {
			fr: 'Deux objets égaux doivent avoir le même hash : la méthode se calcule sur les mêmes champs que `__eq__`.',
			en: 'Two equal objects must share a hash: the method is computed on the same fields as `__eq__`.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Clé manquante', en: 'Missing key' },
		signature: '',
		prompt: {
			fr: 'Déclare un TypedDict Station avec une clé nom de type str et une clé temp de type float.',
			en: 'Declare a TypedDict Station with a str key nom and a float key temp.'
		},
		examples: [
			['Station(nom="lyon", temp=1.5)', "{'nom': 'lyon', 'temp': 1.5}"],
			['Station(nom="lyon")', "{'nom': 'lyon'}"]
		],
		setup: ['from typing import TypedDict'],
		solution: 'class Station(TypedDict):\n    nom: str\n    temp: float',
		hints: [
			{
				fr: 'La déclaration ne contient que des noms et des types : ni constructeur ni valeur par défaut.',
				en: 'The declaration holds names and types only: no constructor, no default value.'
			},
			{
				fr: 'Hérite de `TypedDict` et annote chaque clé comme un champ de classe.',
				en: 'Inherit from `TypedDict` and annotate each key like a class field.'
			}
		],
		why: {
			fr: 'Un TypedDict ne valide rien à l’exécution : la clé absente passe, seul un vérificateur statique la signale.',
			en: 'A TypedDict checks nothing at runtime: the missing key passes, only a static checker reports it.'
		}
	})
];
