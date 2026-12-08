import { d } from './helpers.ts';

/**
 * The class theme: one block of three drills per concept, from the two kinds of
 * attributes up to `ABC`. Only prose is bilingual, the code is written once.
 */
export const drills = [
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Liste partagée entre instances', en: 'A list shared between instances' },
		signature:
			'class Panier:\n    articles = []\n\n    def ajouter(self, nom):\n        self.articles.append(nom)',
		prompt: {
			fr: 'Deux paniers ne doivent rien partager : `a.ajouter("pain")` ne remplit pas `b`.',
			en: 'Two baskets must share nothing: `a.ajouter("pain")` must not fill b.'
		},
		examples: [
			['a = Panier(); b = Panier(); a.ajouter("pain"); b.articles', '[]'],
			['a = Panier(); a.ajouter("pain"); a.articles', "['pain']"]
		],
		solution: 'def __init__(self):\n    self.articles = []',
		hints: [
			{
				fr: 'Un attribut écrit dans le corps de la classe appartient à la classe : toutes les instances lisent le même objet.',
				en: 'An attribute written in the class body belongs to the class: every instance reads the same object.'
			},
			{
				fr: 'Donne à chaque instance sa propre liste, dans le constructeur, avant le premier `ajouter`.',
				en: 'Give every instance its own list in the constructor, before the first `ajouter`.'
			}
		],
		why: {
			fr: '`articles = []` est évalué une seule fois, à la création de la classe : la liste reste partagée tant qu’une instance ne la remplace pas par la sienne.',
			en: '`articles = []` is evaluated once, when the class is created: the list stays shared until an instance replaces it with its own.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Compteur d’instances', en: 'Instance counter' },
		signature: 'class Ticket:',
		prompt: {
			fr: 'Compte les tickets créés dans un attribut de classe `crees`, lisible aussi depuis une instance.',
			en: 'Count the tickets created in a class attribute `crees`, readable from an instance too.'
		},
		examples: [
			['Ticket(); Ticket(); Ticket.crees', '2'],
			['Ticket().crees', '3']
		],
		solution: 'crees = 0\n\ndef __init__(self):\n    Ticket.crees += 1',
		hints: [
			{
				fr: 'Le compteur vit sur la classe, pas sur les objets : une affectation `self.crees = ...` en créerait un par instance.',
				en: 'The counter lives on the class, not on the objects: `self.crees = ...` would create one per instance.'
			},
			{
				fr: 'Déclare l’attribut au niveau de la classe, puis incrémente `Ticket.crees` dans le constructeur.',
				en: 'Declare the attribute at class level, then increment `Ticket.crees` in the constructor.'
			}
		],
		why: {
			fr: '`Ticket.crees += 1` écrit sur la classe ; `self.crees += 1` lirait `0` puis poserait un attribut d’instance qui masquerait le compteur.',
			en: '`Ticket.crees += 1` writes on the class; `self.crees += 1` would read `0` then set an instance attribute hiding the counter.'
		}
	}),
	d({
		level: 'facile',
		tags: ['new'],
		title: { fr: 'Masquer un attribut de classe', en: 'Shadow a class attribute' },
		signature:
			'class Serveur:\n    region = "eu-west"\n\n    def __init__(self, nom):\n        self.nom = nom',
		prompt: {
			fr: 'Ajoute `deplacer(region)` : le serveur change de région, la classe ne bouge pas.',
			en: 'Add `deplacer(region)`: the server changes region, the class does not move.'
		},
		examples: [
			[
				's = Serveur("a"); s.deplacer("us-east"); (s.region, Serveur.region)',
				"('us-east', 'eu-west')"
			],
			['Serveur("a").deplacer("us-east"); Serveur("b").region', "'eu-west'"]
		],
		solution: 'def deplacer(self, region):\n    self.region = region',
		hints: [
			{
				fr: 'Écrire sur `self` ne touche qu’un objet ; écrire sur `Serveur` changerait tous les serveurs.',
				en: 'Writing on `self` touches one object; writing on `Serveur` would change every server.'
			},
			{
				fr: 'Une méthode qui prend `region` et l’affecte sur `self` suffit : l’attribut d’instance masque celui de la classe.',
				en: 'A method taking `region` and assigning it on `self` is enough: the instance attribute shadows the class one.'
			}
		],
		why: {
			fr: '`self.region = ...` crée un attribut d’instance prioritaire sur celui de la classe, qui reste intact pour les autres objets.',
			en: '`self.region = ...` creates an instance attribute that wins over the class one, which stays intact for the other objects.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Constructeur alternatif', en: 'Alternate constructor' },
		signature:
			'class Date:\n    def __init__(self, annee, mois, jour):\n        self.annee = annee\n        self.mois = mois\n        self.jour = jour',
		prompt: {
			fr: 'Ajoute `Date.depuis_iso("2024-03-05")`, qui rend une Date construite depuis ce texte.',
			en: 'Add `Date.depuis_iso("2024-03-05")`, returning a Date built from that text.'
		},
		examples: [
			['Date.depuis_iso("2024-03-05").jour', '5'],
			['type("Sous", (Date,), {}).depuis_iso("2024-01-02").__class__.__name__', "'Sous'"]
		],
		solution:
			'@classmethod\ndef depuis_iso(cls, texte):\n    annee, mois, jour = texte.split("-")\n    return cls(int(annee), int(mois), int(jour))',
		hints: [
			{
				fr: 'L’appel part de la classe et non d’une instance : la méthode doit recevoir la classe là où une méthode normale reçoit `self`.',
				en: 'The call starts from the class, not an instance: the method must receive the class where a normal one receives `self`.'
			},
			{
				fr: '`@classmethod` fournit `cls` en premier argument, à passer à `cls(...)` pour construire.',
				en: '`@classmethod` supplies `cls` as the first argument, to hand to `cls(...)` when building.'
			}
		],
		why: {
			fr: '`@classmethod` reçoit la classe et non l’instance : le même code construirait une sous-classe avec son propre constructeur.',
			en: '`@classmethod` receives the class, not the instance: the same code would build a subclass with its own constructor.'
		}
	}),
	d({
		level: 'facile',
		tags: ['new'],
		title: { fr: 'Méthode sans instance', en: 'Method with no instance' },
		signature: 'class Temp:',
		prompt: {
			fr: 'Ajoute `Temp.de_celsius(100)`, qui rend 212.0 sans qu’on construise de Temp.',
			en: 'Add `Temp.de_celsius(100)`, returning 212.0 without building a Temp.'
		},
		examples: [
			['Temp.de_celsius(100)', '212.0'],
			['Temp().de_celsius(0)', '32.0']
		],
		solution: '@staticmethod\ndef de_celsius(c):\n    return c * 9 / 5 + 32',
		hints: [
			{
				fr: 'La conversion ne lit rien de l’objet : elle pourrait être une fonction libre rangée dans la classe.',
				en: 'The conversion reads nothing from the object: it could be a free function parked in the class.'
			},
			{
				fr: '`@staticmethod` déclare une méthode qui ne reçoit ni `self` ni `cls`.',
				en: '`@staticmethod` declares a method that receives neither `self` nor `cls`.'
			}
		],
		why: {
			fr: '`@staticmethod` rend une fonction rangée dans la classe : appelable sur la classe comme sur une instance, sans argument implicite.',
			en: '`@staticmethod` makes a function stored in the class: callable on the class or an instance, with no implicit argument.'
		}
	}),
	d({
		level: 'difficile',
		tags: ['new'],
		title: { fr: 'Propriété qui valide', en: 'Property that validates' },
		signature: 'class Compte:\n    def __init__(self, solde=0):\n        self.solde = solde',
		prompt: {
			fr: 'Refuse un solde négatif : `Compte(-1)` doit lever `ValueError`, et `c.solde` rend le montant.',
			en: 'Reject a negative balance: `Compte(-1)` must raise `ValueError`, and `c.solde` returns the amount.'
		},
		examples: [
			['Compte(10).solde', '10'],
			['Compte(-1)', 'ValueError']
		],
		solution:
			'@property\ndef solde(self):\n    return self._solde\n\n@solde.setter\ndef solde(self, valeur):\n    if valeur < 0:\n        raise ValueError("solde négatif")\n    self._solde = valeur',
		hints: [
			{
				fr: 'Le constructeur affecte déjà `self.solde` : c’est cette écriture qu’il faut contrôler, donc la même propriété doit lire et écrire.',
				en: 'The constructor already assigns `self.solde`: that write is what needs checking, so the same property must read and write.'
			},
			{
				fr: 'Déclare `solde` en `@property`, puis son écriture avec `@solde.setter` sur une seconde méthode du même nom.',
				en: 'Declare `solde` as a `@property`, then its write side with `@solde.setter` on a second method of the same name.'
			}
		],
		why: {
			fr: 'La propriété et son setter partagent un nom : `self.solde = ...` passe par le setter, qui range la valeur sous `_solde`.',
			en: 'The property and its setter share one name: `self.solde = ...` goes through the setter, which stores the value under `_solde`.'
		}
	}),
	d({
		level: 'facile',
		tags: ['new'],
		title: { fr: 'Redéfinir une méthode', en: 'Override a method' },
		signature: 'class Chien(Animal):',
		setup: [
			'class Animal:\n    def __init__(self, nom):\n        self.nom = nom\n\n    def parler(self):\n        return "..."'
		],
		prompt: {
			fr: '`Chien("Rex").parler()` rend `Rex dit wouf`, et le nom vient du constructeur hérité.',
			en: '`Chien("Rex").parler()` returns `Rex dit wouf`, and the name comes from the inherited constructor.'
		},
		examples: [
			['Chien("Rex").parler()', "'Rex dit wouf'"],
			['Chien("Rex").nom', "'Rex'"]
		],
		solution: 'def parler(self):\n    return f"{self.nom} dit wouf"',
		hints: [
			{
				fr: 'Le constructeur est déjà hérité : rien à réécrire, `self.nom` existe déjà sur l’objet.',
				en: 'The constructor is already inherited: nothing to rewrite, `self.nom` is already on the object.'
			},
			{
				fr: 'Redéfinis `parler` sous le même nom que dans la classe parente.',
				en: 'Redefine `parler` under the same name as in the parent class.'
			}
		],
		why: {
			fr: 'Une méthode redéfinie masque celle du parent : `super()` ne sert que pour compléter, pas pour remplacer.',
			en: 'A redefined method shadows the parent one: `super()` is for completing, not for replacing.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Compléter le parent', en: 'Complete the parent' },
		signature: 'class Velo(Vehicule):',
		setup: ['class Vehicule:\n    def __init__(self, roues):\n        self.roues = roues'],
		prompt: {
			fr: '`Velo("rouge")` n’a que la couleur en argument : les deux roues viennent du parent.',
			en: '`Velo("rouge")` only takes the colour: the two wheels come from the parent.'
		},
		examples: [
			['v = Velo("rouge"); (v.roues, v.couleur)', "(2, 'rouge')"],
			['Velo("bleu").roues', '2']
		],
		solution: 'def __init__(self, couleur):\n    super().__init__(2)\n    self.couleur = couleur',
		hints: [
			{
				fr: 'Le constructeur du parent attend un nombre de roues : ta signature ne le reçoit pas, c’est toi qui le fournis.',
				en: 'The parent constructor expects a wheel count: your signature does not take it, you supply it.'
			},
			{
				fr: '`super().__init__(2)` exécute le constructeur du parent, puis tu ajoutes `self.couleur`.',
				en: '`super().__init__(2)` runs the parent constructor, then you add `self.couleur`.'
			}
		],
		why: {
			fr: '`super().__init__(...)` complète la construction : sans lui, `self.roues` n’existe pas et l’attribut du parent manque.',
			en: '`super().__init__(...)` completes the construction: without it `self.roues` does not exist and the parent attribute is missing.'
		}
	}),
	d({
		level: 'difficile',
		tags: ['new'],
		title: { fr: 'MRO en diamant', en: 'Diamond MRO' },
		signature: 'class D(B, C):',
		setup: [
			'class A:\n    def qui(self):\n        return "A"\n\nclass B(A):\n    def qui(self):\n        return "B" + super().qui()\n\nclass C(A):\n    def qui(self):\n        return "C" + super().qui()'
		],
		prompt: {
			fr: '`D()` hérite de `B` et de `C` : son `qui()` complète la chaîne, une seule fois par classe.',
			en: '`D()` inherits from `B` and `C`: its `qui()` completes the chain, once per class.'
		},
		examples: [
			['D().qui()', "'DBCA'"],
			['[k.__name__ for k in D.__mro__]', "['D', 'B', 'C', 'A', 'object']"]
		],
		solution: 'def qui(self):\n    return "D" + super().qui()',
		hints: [
			{
				fr: 'Chaque `super()` appelle la classe **suivante dans le MRO**, pas le parent de la classe où il est écrit.',
				en: 'Each `super()` calls the class **next in the MRO**, not the parent of the class it is written in.'
			},
			{
				fr: 'Le MRO de `D` est `D, B, C, A, object` : préfixe par `"D"`, puis laisse `super()` faire le reste.',
				en: 'The MRO of `D` is `D, B, C, A, object`: prefix with `"D"`, then let `super()` do the rest.'
			}
		],
		why: {
			fr: '`D` passe avant `C` (`D → B → C → A`) : `super()` depuis `B` atteint `C`, et `A` n’est traversée qu’une fois.',
			en: '`D` comes before `C` (`D → B → C → A`): `super()` from `B` reaches `C`, and `A` is walked only once.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Composer plutôt qu’hériter', en: 'Compose instead of inherit' },
		signature: 'class Voiture:',
		setup: [
			'class Moteur:\n    def __init__(self, puissance):\n        self.puissance = puissance\n\n    def demarrer(self):\n        return f"{self.puissance}ch"'
		],
		prompt: {
			fr: 'Une Voiture contient un Moteur et lui délègue le démarrage : `Voiture(90).demarrer()` rend `90ch`.',
			en: 'A Voiture holds a Moteur and delegates the start: `Voiture(90).demarrer()` returns `90ch`.'
		},
		examples: [
			['Voiture(90).demarrer()', "'90ch'"],
			['Voiture(90).moteur.puissance', '90']
		],
		solution:
			'def __init__(self, puissance):\n    self.moteur = Moteur(puissance)\n\ndef demarrer(self):\n    return self.moteur.demarrer()',
		hints: [
			{
				fr: 'Voiture n’est pas un Moteur : elle en possède un et lui transmet la demande.',
				en: 'A Voiture is not a Moteur: it owns one and passes the request along.'
			},
			{
				fr: 'Construis le `Moteur` dans `__init__`, puis appelle sa méthode depuis celle de `Voiture`.',
				en: 'Build the `Moteur` in `__init__`, then call its method from the `Voiture` one.'
			}
		],
		why: {
			fr: 'La composition garde les deux classes indépendantes : le moteur se remplace sans hériter de quoi que ce soit.',
			en: 'Composition keeps both classes independent: the engine can be swapped without inheriting anything.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Déléguer par `__getattr__`', en: 'Delegate through `__getattr__`' },
		signature: 'class Service:',
		setup: [
			'class Journal:\n    def __init__(self):\n        self.lignes = []\n\n    def ecrire(self, texte):\n        self.lignes.append(texte)'
		],
		prompt: {
			fr: 'Un Service garde un `journal` et délègue tout attribut qu’il n’a pas : `Service().ecrire("ok")` remplit ses `lignes`.',
			en: 'A Service holds a `journal` and delegates every attribute it lacks: `Service().ecrire("ok")` fills its `lignes`.'
		},
		examples: [
			['s = Service(); s.ecrire("ok"); s.lignes', "['ok']"],
			['Service().absent', 'AttributeError']
		],
		solution:
			'def __init__(self):\n    self.journal = Journal()\n\ndef __getattr__(self, nom):\n    return getattr(self.journal, nom)',
		hints: [
			{
				fr: 'Le journal est un attribut de l’objet ; l’écriture, elle, reste une méthode du journal.',
				en: 'The journal is an attribute of the object; writing stays a method of the journal.'
			},
			{
				fr: '`__getattr__` n’est appelé que pour un attribut introuvable : renvoie `getattr(self.journal, nom)`.',
				en: '`__getattr__` is only called for a missing attribute: return `getattr(self.journal, nom)`.'
			}
		],
		why: {
			fr: '`__getattr__` ne voit que les attributs absents, ce qui en fait une délégation ; `__getattribute__` intercepterait tout, y compris `journal`.',
			en: '`__getattr__` only sees missing attributes, which makes it a delegation; `__getattribute__` would intercept everything, `journal` included.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Une facture et ses lignes', en: 'An invoice and its lines' },
		signature: 'class Facture:',
		setup: [
			'class Ligne:\n    def __init__(self, prix, quantite):\n        self.prix = prix\n        self.quantite = quantite'
		],
		prompt: {
			fr: 'Une Facture garde ses lignes, en ajoute, et additionne prix × quantité.',
			en: 'A Facture keeps its lines, adds them, and sums price × quantity.'
		},
		examples: [
			['f = Facture(); f.ajouter(10, 2); f.ajouter(5); f.total()', '25'],
			['Facture().total()', '0']
		],
		solution:
			'def __init__(self):\n    self.lignes = []\n\ndef ajouter(self, prix, quantite=1):\n    self.lignes.append(Ligne(prix, quantite))\n\ndef total(self):\n    return sum(ligne.prix * ligne.quantite for ligne in self.lignes)',
		hints: [
			{
				fr: 'Trois gestes : une liste vide à la construction, un ajout qui fabrique la ligne, un total qui la parcourt.',
				en: 'Three steps: an empty list at construction, an add that builds the line, a total that walks it.'
			},
			{
				fr: '`quantite` vaut `1` par défaut, et `sum` sur un générateur suffit pour le total.',
				en: '`quantite` defaults to `1`, and `sum` over a generator does the total.'
			}
		],
		why: {
			fr: 'La facture ne connaît que `Ligne` : `sum` sur un générateur additionne sans stocker de sous-totaux.',
			en: 'The invoice only knows `Ligne`: `sum` over a generator adds without storing subtotals.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Pile indexable', en: 'Indexable stack' },
		signature: 'class Pile:',
		prompt: {
			fr: 'Une pile s’empile, se compte avec `len`, et s’indexe depuis le sommet : `pile[0]` est le dernier empilé.',
			en: 'A stack pushes, counts with `len`, and indexes from the top: `pile[0]` is the last one pushed.'
		},
		examples: [
			['p = Pile(); p.push(1); p.push(2); (len(p), p[0], p[1])', '(2, 2, 1)'],
			['Pile()[0]', 'IndexError']
		],
		solution:
			'def __init__(self):\n    self._items = []\n\ndef push(self, x):\n    self._items.append(x)\n\ndef __len__(self):\n    return len(self._items)\n\ndef __getitem__(self, i):\n    return self._items[-1 - i]',
		hints: [
			{
				fr: '`len(pile)` et `pile[0]` ne sont pas des appels de méthode : ce sont deux protocoles à implémenter.',
				en: '`len(pile)` and `pile[0]` are not method calls: they are two protocols to implement.'
			},
			{
				fr: '`__len__` délègue à la liste ; `__getitem__` traduit un index depuis le sommet en index négatif.',
				en: '`__len__` delegates to the list; `__getitem__` turns an index from the top into a negative one.'
			}
		],
		why: {
			fr: '`__getitem__` est ce qui rend `pile[0]` possible ; `__len__` seul n’aurait rien indexé.',
			en: '`__getitem__` is what makes `pile[0]` possible; `__len__` alone would not index anything.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Parcourir et tester', en: 'Iterate and test' },
		signature:
			'class Sac:\n    def __init__(self):\n        self._items = []\n\n    def ajouter(self, x):\n        self._items.append(x)',
		prompt: {
			fr: 'Fais que `for x in sac` parcoure le sac et que `3 in sac` teste son contenu.',
			en: 'Make `for x in sac` walk the bag and `3 in sac` test its content.'
		},
		examples: [
			['s = Sac(); s.ajouter("a"); s.ajouter("b"); list(s)', "['a', 'b']"],
			['s = Sac(); s.ajouter(3); (3 in s, 4 in s)', '(True, False)']
		],
		solution:
			'def __iter__(self):\n    return iter(self._items)\n\ndef __contains__(self, x):\n    return x in self._items',
		hints: [
			{
				fr: 'Deux protocoles distincts : celui qui parcourt, et celui qui teste l’appartenance.',
				en: 'Two separate protocols: the one that walks, and the one that tests membership.'
			},
			{
				fr: '`__iter__` rend `iter(self._items)` ; sans `__contains__`, `in` passerait déjà par l’itération.',
				en: '`__iter__` returns `iter(self._items)`; without `__contains__`, `in` would already fall back to iteration.'
			}
		],
		why: {
			fr: 'Sans `__contains__`, `in` parcourt tout ; l’implémenter répond sans parcours quand la structure sait le faire.',
			en: 'Without `__contains__`, `in` walks everything; implementing it answers without a walk when the structure can.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Écriture indexée', en: 'Indexed write' },
		signature:
			'class Tableau:\n    def __init__(self):\n        self._cases = {}\n\n    def __getitem__(self, i):\n        return self._cases.get(i, 0)',
		prompt: {
			fr: 'Écrire `t[2] = 5` remplit la case, `t[2]` la relit, et une case jamais écrite vaut 0.',
			en: 'Writing `t[2] = 5` fills the slot, `t[2]` reads it back, and an unwritten slot is 0.'
		},
		examples: [
			['t = Tableau(); t[2] = 5; t[2]', '5'],
			['Tableau()[7]', '0']
		],
		solution: 'def __setitem__(self, i, valeur):\n    self._cases[i] = valeur',
		hints: [
			{
				fr: 'L’écriture indexée est un protocole à part : `__getitem__` ne la couvre pas.',
				en: 'Indexed writing is a protocol of its own: `__getitem__` does not cover it.'
			},
			{
				fr: '`__setitem__` reçoit l’index puis la valeur, et n’a rien à renvoyer.',
				en: '`__setitem__` receives the index then the value, and has nothing to return.'
			}
		],
		why: {
			fr: '`t[2] = 5` appelle `__setitem__(t, 2, 5)` et ignore son retour ; seul `__getitem__` décide de la lecture.',
			en: '`t[2] = 5` calls `__setitem__(t, 2, 5)` and ignores its return; only `__getitem__` decides the read.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: '`str` et `repr`', en: '`str` and `repr`' },
		signature:
			'class Erreur:\n    def __init__(self, code):\n        self.code = code\n\n    def __str__(self):\n        return f"erreur {self.code}"',
		prompt: {
			fr: 'Fais que `repr(e)` rende `Erreur(code=404)` sans changer ce que `str(e)` affiche.',
			en: 'Make `repr(e)` return `Erreur(code=404)` without changing what `str(e)` shows.'
		},
		examples: [
			['repr(Erreur(404))', "'Erreur(code=404)'"],
			['str(Erreur(404))', "'erreur 404'"]
		],
		solution: 'def __repr__(self):\n    return f"Erreur(code={self.code})"',
		hints: [
			{
				fr: '`str` et `repr` répondent à deux publics : l’utilisateur d’un côté, le développeur de l’autre.',
				en: '`str` and `repr` answer two audiences: the user on one side, the developer on the other.'
			},
			{
				fr: '`__repr__` rend une expression qui reconstruirait l’objet ; `__str__` garde son message.',
				en: '`__repr__` returns an expression that would rebuild the object; `__str__` keeps its message.'
			}
		],
		why: {
			fr: '`repr` sert au debug et dans les conteneurs, `str` à l’affichage : `str` retombe sur `repr` s’il manque, l’inverse n’est pas vrai.',
			en: '`repr` is for debugging and containers, `str` for display: `str` falls back to `repr` when missing, not the other way round.'
		}
	}),
	d({
		level: 'facile',
		tags: ['new'],
		title: { fr: 'Objet appelable', en: 'Callable object' },
		signature:
			'class Multiplicateur:\n    def __init__(self, facteur):\n        self.facteur = facteur',
		prompt: {
			fr: 'Fais que l’objet s’appelle : `Multiplicateur(3)(5)` vaut 15.',
			en: 'Make the object callable: `Multiplicateur(3)(5)` is 15.'
		},
		examples: [
			['Multiplicateur(3)(5)', '15'],
			['callable(Multiplicateur(2))', 'True']
		],
		solution: 'def __call__(self, x):\n    return x * self.facteur',
		hints: [
			{
				fr: '`Multiplicateur(3)` construit l’objet : la parenthèse suivante doit l’appeler.',
				en: '`Multiplicateur(3)` builds the object: the next parenthesis must call it.'
			},
			{
				fr: '`__call__` reçoit l’argument de cet appel, et `self.facteur` est déjà là.',
				en: '`__call__` receives that call’s argument, and `self.facteur` is already there.'
			}
		],
		why: {
			fr: '`__call__` rend l’instance appelable : `callable()` la reconnaît et l’objet se passe comme une fonction.',
			en: '`__call__` makes the instance callable: `callable()` recognizes it and the object passes around like a function.'
		}
	}),
	d({
		level: 'facile',
		tags: ['new'],
		title: { fr: 'Véracité d’un objet', en: 'Object truthiness' },
		signature: 'class Sac:\n    def __init__(self, items):\n        self.items = items',
		prompt: {
			fr: 'Un sac vide doit être faux, un sac plein vrai, sans que l’appel ait à compter les éléments.',
			en: 'An empty bag must be false, a full one true, with no counting at the call site.'
		},
		examples: [
			['bool(Sac([]))', 'False'],
			['bool(Sac([1]))', 'True']
		],
		solution: 'def __bool__(self):\n    return len(self.items) > 0',
		hints: [
			{
				fr: 'Sans méthode dédiée, tout objet est vrai, même vide.',
				en: 'With no dedicated method, every object is truthy, even empty.'
			},
			{
				fr: '`__bool__` rend un booléen, et c’est lui que `if sac:` interroge.',
				en: '`__bool__` returns a boolean, and `if sac:` is what asks it.'
			}
		],
		why: {
			fr: '`__bool__` n’est consulté que s’il existe ; sinon Python retombe sur `__len__`, puis considère l’objet vrai.',
			en: '`__bool__` is only consulted when it exists; otherwise Python falls back to `__len__`, then treats the object as true.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Gestionnaire de contexte', en: 'Context manager' },
		signature: 'class Verrou:\n    def __init__(self):\n        self.ouvert = False',
		prompt: {
			fr: 'Fais de Verrou un gestionnaire de contexte : `with v:` l’ouvre à l’entrée et le referme à la sortie.',
			en: 'Turn Verrou into a context manager: `with v:` opens it on entry and closes it on exit.'
		},
		examples: [
			['v = Verrou(); exec("with v as x: pass"); (x is v, v.ouvert)', '(True, False)'],
			['Verrou().__exit__(None, None, None)', 'False']
		],
		solution:
			'def __enter__(self):\n    self.ouvert = True\n    return self\n\ndef __exit__(self, exc_type, exc, tb):\n    self.ouvert = False\n    return False',
		hints: [
			{
				fr: 'L’entrée ouvre et se rend disponible ; la sortie referme, quoi qu’il arrive dans le bloc.',
				en: 'Entry opens and makes itself available; exit closes, whatever happens in the block.'
			},
			{
				fr: '`__enter__` rend `self` ; `__exit__` reçoit l’exception et rend `False` pour la laisser remonter.',
				en: '`__enter__` returns `self`; `__exit__` receives the exception and returns `False` to let it propagate.'
			}
		],
		why: {
			fr: '`with` appelle `__enter__` puis `__exit__` : un `False` en retour laisse l’exception remonter, un `True` l’avale.',
			en: '`with` calls `__enter__` then `__exit__`: returning `False` lets the exception propagate, `True` swallows it.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Sortie qui avale', en: 'Exit that swallows' },
		signature: 'class Silencieux:\n    def __enter__(self):\n        return self',
		prompt: {
			fr: 'Fais que le bloc `with` n’échoue jamais, même quand une erreur y est levée.',
			en: 'Make the `with` block never fail, even when an error is raised inside it.'
		},
		examples: [
			['s = Silencieux(); exec("with s: raise ValueError()"); "survécu"', "'survécu'"],
			['Silencieux().__exit__(ValueError, ValueError(), None)', 'True']
		],
		solution: 'def __exit__(self, exc_type, exc, tb):\n    return True',
		hints: [
			{
				fr: 'C’est la valeur de retour de la sortie qui décide du sort de l’exception.',
				en: 'The exit method’s return value decides the fate of the exception.'
			},
			{
				fr: 'Rends `True` depuis `__exit__`, et l’erreur n’atteint pas l’appelant.',
				en: 'Return `True` from `__exit__`, and the error never reaches the caller.'
			}
		],
		why: {
			fr: 'Un `__exit__` qui rend `True` supprime l’exception : c’est ce que fait `contextlib.suppress`, jamais un filet général.',
			en: 'An `__exit__` returning `True` discards the exception: that is what `contextlib.suppress` does, never a general net.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Entrée qui rend la ressource', en: 'Entry that returns the resource' },
		signature: 'class Ouverture:\n    def __init__(self):\n        self.ressource = "fichier"',
		prompt: {
			fr: 'Fais que `with Ouverture() as x:` donne la ressource, et non le gestionnaire.',
			en: 'Make `with Ouverture() as x:` bind the resource, not the manager.'
		},
		examples: [
			['o = Ouverture(); exec("with o as y: pass"); y', "'fichier'"],
			['Ouverture().__exit__(None, None, None)', 'False']
		],
		solution:
			'def __enter__(self):\n    return self.ressource\n\ndef __exit__(self, exc_type, exc, tb):\n    return False',
		hints: [
			{
				fr: 'Le nom après `as` reçoit ce que rend l’entrée, pas le gestionnaire.',
				en: 'The name after `as` receives what entry returns, not the manager.'
			},
			{
				fr: '`__enter__` rend `self.ressource` ; `__exit__` rend `False` et ne fait rien.',
				en: '`__enter__` returns `self.ressource`; `__exit__` returns `False` and does nothing.'
			}
		],
		why: {
			fr: '`with … as x` lie `x` au retour de `__enter__` : c’est cette valeur qui doit être l’objet utile, comme un fichier ouvert.',
			en: '`with … as x` binds `x` to what `__enter__` returns: that value must be the useful object, like an open file.'
		}
	}),
	d({
		level: 'difficile',
		tags: ['new'],
		title: { fr: 'Décorateur qui compte', en: 'Decorator that counts' },
		signature: 'def compte(f):',
		setup: ['from functools import wraps', 'def carre(x):\n    return x * x'],
		prompt: {
			fr: 'Renvoie une version de `f` qui compte ses appels dans `appels`, en gardant son nom.',
			en: 'Return a version of `f` that counts its calls in `appels`, keeping its name.'
		},
		examples: [
			['c = compte(carre); (c(3), c.appels)', '(9, 1)'],
			['compte(carre).__name__', "'carre'"]
		],
		solution:
			'@wraps(f)\ndef enveloppe(*args, **kwargs):\n    enveloppe.appels += 1\n    return f(*args, **kwargs)\n\nenveloppe.appels = 0\nreturn enveloppe',
		hints: [
			{
				fr: 'Le décorateur rend une nouvelle fonction : c’est elle qui compte, puis appelle l’originale.',
				en: 'The decorator returns a new function: it does the counting, then calls the original.'
			},
			{
				fr: '`@wraps(f)` recopie le nom ; l’attribut `appels` se pose sur la fonction rendue, hors de l’appel.',
				en: '`@wraps(f)` copies the name; the `appels` attribute is set on the returned function, outside the call.'
			}
		],
		why: {
			fr: 'Un décorateur est une fonction qui rend une fonction : l’état du compteur vit sur l’enveloppe, et `@wraps` recopie `__name__`.',
			en: 'A decorator is a function returning a function: the counter state lives on the wrapper, and `@wraps` copies `__name__`.'
		}
	}),
	d({
		level: 'difficile',
		tags: ['new'],
		title: { fr: 'Décorateur à argument', en: 'Decorator with an argument' },
		signature: 'def repete(n):',
		setup: ['from functools import wraps', 'def carre(x):\n    return x * x'],
		prompt: {
			fr: 'Renvoie un décorateur qui répète `n` fois l’appel et rend la liste des résultats.',
			en: 'Return a decorator that repeats the call `n` times and returns the list of results.'
		},
		examples: [
			['trois = repete(3); trois(carre)(2)', '[4, 4, 4]'],
			['repete(0)(carre)(2)', '[]'],
			['repete(2)(carre).__name__', "'carre'"]
		],
		solution:
			'def decorateur(f):\n    @wraps(f)\n    def enveloppe(*args, **kwargs):\n        return [f(*args, **kwargs) for _ in range(n)]\n    return enveloppe\n\nreturn decorateur',
		hints: [
			{
				fr: 'Trois étages : la fabrique, le décorateur, l’appel. `n` est connu au premier et lu au dernier.',
				en: 'Three levels: the factory, the decorator, the call. `n` is known at the first and read at the last.'
			},
			{
				fr: 'La fabrique rend une fonction qui prend `f` et rend l’enveloppe, celle qui répète et rend la liste.',
				en: 'The factory returns a function taking `f` and returning the wrapper, the one that repeats and returns the list.'
			}
		],
		why: {
			fr: '`@repete(3)` appelle d’abord la fabrique : ce qu’elle rend est le décorateur qui reçoit la fonction.',
			en: '`@repete(3)` calls the factory first: what it returns is the decorator that receives the function.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Décorateur qui apaise', en: 'Decorator that calms' },
		signature: 'def calme(f):',
		setup: ['from functools import wraps', 'def entier(texte):\n    return int(texte)'],
		prompt: {
			fr: 'Renvoie une version de `f` qui rend `None` au lieu de lever `ValueError`.',
			en: 'Return a version of `f` that returns `None` instead of raising `ValueError`.'
		},
		examples: [
			['calme(entier)("42")', '42'],
			['calme(entier)("4x")', 'None']
		],
		solution:
			'@wraps(f)\ndef enveloppe(*args, **kwargs):\n    try:\n        return f(*args, **kwargs)\n    except ValueError:\n        return None\nreturn enveloppe',
		hints: [
			{
				fr: 'L’exception se rattrape autour de l’appel à la fonction d’origine, pas autour du décorateur.',
				en: 'The exception is caught around the call to the original function, not around the decorator.'
			},
			{
				fr: 'Un `try` dans l’enveloppe, `except ValueError` qui rend `None`, et `@wraps(f)` pour le nom.',
				en: 'A `try` in the wrapper, `except ValueError` returning `None`, and `@wraps(f)` for the name.'
			}
		],
		why: {
			fr: 'Un décorateur enveloppe l’appel : c’est le seul endroit d’où l’on peut transformer ce que l’originale lève.',
			en: 'A decorator wraps the call: it is the only place from which the original’s raise can be transformed.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Fonction imbriquée sur `self`', en: 'Nested function over `self`' },
		signature: 'class Compteur:\n    def __init__(self):\n        self.n = 0',
		prompt: {
			fr: 'Ajoute `incrementer()` qui rend une fonction augmentant le compteur à chaque appel.',
			en: 'Add `incrementer()` returning a function that bumps the counter on each call.'
		},
		examples: [
			['c = Compteur(); f = c.incrementer(); (f(), f(), c.n)', '(1, 2, 2)'],
			['c = Compteur(); c.incrementer()(); c.n', '1']
		],
		solution:
			'def incrementer(self):\n    def pas():\n        self.n += 1\n        return self.n\n    return pas',
		hints: [
			{
				fr: 'La fonction rendue doit se souvenir du compteur, sans le recevoir en argument.',
				en: 'The returned function must remember the counter, without receiving it as an argument.'
			},
			{
				fr: 'Une fonction imbriquée capture `self` : elle écrit `self.n` comme le ferait une méthode.',
				en: 'A nested function captures `self`: it writes `self.n` the way a method would.'
			}
		],
		why: {
			fr: 'La fonction imbriquée capture `self` par la portée : `self.n += 1` modifie l’objet, pas une copie.',
			en: 'The nested function captures `self` through scope: `self.n += 1` mutates the object, not a copy.'
		}
	}),
	d({
		level: 'difficile',
		tags: ['new'],
		title: { fr: 'Lambda et variable partagée', en: 'Lambda and the shared variable' },
		signature: 'class Actions:\n    def __init__(self):\n        self.faites = []',
		prompt: {
			fr: 'Ajoute `planifier(noms)` : une fonction par nom, chacune rendant son propre nom.',
			en: 'Add `planifier(noms)`: one function per name, each returning its own name.'
		},
		examples: [
			['a = Actions(); [f() for f in a.planifier(["a", "b"])]', "['a', 'b']"],
			['Actions().planifier([])', '[]']
		],
		solution: 'def planifier(self, noms):\n    return [lambda nom=nom: nom for nom in noms]',
		hints: [
			{
				fr: 'Une lambda dans une boucle regarde la variable au moment de l’appel, pas au moment de sa création.',
				en: 'A lambda inside a loop looks at the variable when called, not when created.'
			},
			{
				fr: 'Fixe la valeur dans le défaut du paramètre : `lambda nom=nom: nom`.',
				en: 'Freeze the value in the parameter default: `lambda nom=nom: nom`.'
			}
		],
		why: {
			fr: 'Le défaut est évalué à la création de chaque lambda : c’est lui qui fige le nom, la variable de boucle étant partagée.',
			en: 'The default is evaluated when each lambda is created: it freezes the name, the loop variable being shared.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Attribut à deux soulignés', en: 'Double-underscore attribute' },
		signature: 'class Compte:\n    def __init__(self, solde):\n        self.__solde = solde',
		prompt: {
			fr: 'Expose le solde en lecture par `c.solde`, sans rendre `__solde` accessible de l’extérieur.',
			en: 'Expose the balance for reading through `c.solde`, without making `__solde` reachable from outside.'
		},
		examples: [
			['Compte(10).solde', '10'],
			['hasattr(Compte(10), "__solde")', 'False']
		],
		solution: '@property\ndef solde(self):\n    return self.__solde',
		hints: [
			{
				fr: '`__solde` n’est pas privé : son nom est transformé en `_Compte__solde` à la définition.',
				en: '`__solde` is not private: its name is rewritten to `_Compte__solde` at definition time.'
			},
			{
				fr: 'Une propriété `solde` qui lit `self.__solde` depuis le corps de la classe, où le nom se démangle.',
				en: 'A `solde` property reading `self.__solde` from the class body, where the name is unmangled.'
			}
		],
		why: {
			fr: 'Le name mangling s’applique au code écrit dans la classe : `self.__solde` y désigne `_Compte__solde`, invisible sous ce nom depuis l’extérieur.',
			en: 'Name mangling applies to code written in the class: `self.__solde` means `_Compte__solde`, invisible under that name from outside.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Dataclass à liste', en: 'Dataclass with a list' },
		signature: '',
		prompt: {
			fr: 'Déclare une dataclass Commande : un `id` entier et une liste `articles` vide par défaut, jamais partagée entre deux commandes.',
			en: 'Declare a Commande dataclass: an integer `id` and an empty `articles` list by default, never shared between two orders.'
		},
		examples: [
			['a = Commande(1); b = Commande(2); a.articles.append("x"); b.articles', '[]'],
			['Commande(1)', 'Commande(id=1, articles=[])']
		],
		solution:
			'@dataclass\nclass Commande:\n    id: int\n    articles: list = field(default_factory=list)',
		hints: [
			{
				fr: 'Un défaut mutable écrit directement dans la classe serait partagé par toutes les instances.',
				en: 'A mutable default written straight into the class would be shared by every instance.'
			},
			{
				fr: '`field(default_factory=list)` demande une liste neuve à chaque construction.',
				en: '`field(default_factory=list)` asks for a fresh list at each construction.'
			}
		],
		why: {
			fr: '`default_factory` est appelée à chaque instance : la liste est neuve, là où `articles: list = []` lèverait depuis 3.11.',
			en: '`default_factory` is called per instance: the list is fresh, where `articles: list = []` has raised since 3.11.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Attributs verrouillés', en: 'Locked-down attributes' },
		signature: 'class Point:',
		prompt: {
			fr: 'Déclare `x` et `y` comme seuls attributs possibles : `p.z = 3` doit lever.',
			en: 'Declare `x` and `y` as the only possible attributes: `p.z = 3` must raise.'
		},
		examples: [
			['Point(1, 2).x', '1'],
			['Point(1, 2).z = 3', 'AttributeError']
		],
		solution: '__slots__ = ("x", "y")\n\ndef __init__(self, x, y):\n    self.x = x\n    self.y = y',
		hints: [
			{
				fr: 'Sans dictionnaire d’instance, l’objet ne peut porter que les noms annoncés à l’avance.',
				en: 'Without an instance dictionary, the object can only carry the names announced in advance.'
			},
			{
				fr: '`__slots__` au niveau de la classe, avec un tuple de noms, avant le constructeur.',
				en: '`__slots__` at class level, with a tuple of names, before the constructor.'
			}
		],
		why: {
			fr: '`__slots__` remplace le dictionnaire d’instance par des emplacements fixes : un nom absent lève `AttributeError`.',
			en: '`__slots__` replaces the instance dictionary with fixed slots: a missing name raises `AttributeError`.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Classe abstraite', en: 'Abstract class' },
		signature: 'class Carre(Forme):',
		setup: [
			'from abc import ABC, abstractmethod\n\nclass Forme(ABC):\n    @abstractmethod\n    def aire(self):\n        ...'
		],
		prompt: {
			fr: 'Un carré de côté 3 calcule son aire ; `Forme` reste impossible à construire.',
			en: 'A square of side 3 computes its area; `Forme` stays impossible to instantiate.'
		},
		examples: [
			['Carre().aire()', '9'],
			['type("Incomplet", (Forme,), {})()', 'TypeError']
		],
		solution:
			'def __init__(self, cote=3):\n    self.cote = cote\n\ndef aire(self):\n    return self.cote * self.cote',
		hints: [
			{
				fr: 'Une classe abstraite ne s’instancie pas tant qu’une méthode abstraite n’a pas de corps concret.',
				en: 'An abstract class cannot be instantiated until an abstract method has a concrete body.'
			},
			{
				fr: '`Carre` hérite de `Forme` et fournit `aire` ; la sous-classe vide, elle, lève à la construction.',
				en: '`Carre` inherits from `Forme` and provides `aire`; an empty subclass raises at construction.'
			}
		],
		why: {
			fr: '`@abstractmethod` bloque l’instanciation tant que la méthode n’est pas implémentée : l’erreur arrive à `Carre()`, pas à l’appel de `aire`.',
			en: '`@abstractmethod` blocks instantiation until the method is implemented: the error hits at `Carre()`, not at the `aire` call.'
		}
	})
];
