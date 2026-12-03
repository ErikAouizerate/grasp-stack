# Objets

Un objet est une table de clés en chaîne, rangée dans un ordre précis et posée sur un
prototype. Lire du code, c'est savoir quelle clé existe vraiment, dans quel ordre elle
sort, et si deux variables désignent le même objet.

## Des clés qui sont toujours des chaînes

| Écriture | Clé rangée | Accès |
|---|---|---|
| `{ a: 1 }` | `'a'` | `o.a`, `o['a']` |
| `{ 1: 'x' }` | `'1'` | `o[1]`, `o['1']` |
| `{ [NaN]: 1 }` | `'NaN'` | `o[NaN]`, `o['NaN']` |
| `{ [key]: 1 }` | la valeur de `key` | clé calculée à la création |
| `{ [sym]: 1 }` | un symbole | `o[sym]`, jamais dans `Object.keys` |

Une clé calculée se déclare entre crochets : `{ [name]: value }`. Un symbole
n'apparaît ni dans `Object.keys`, ni dans `for...in`, ni dans `JSON.stringify` :
seul `Object.getOwnPropertySymbols` le trouve.

## Ordre de parcours

Les clés « entières » montent en tête, triées par valeur ; les autres gardent leur
ordre d'insertion. Supprimer puis réinsérer une clé la renvoie à la fin.

```js
const o = { b: 1, a: 2 };
delete o.b;
o.b = 3;
Object.keys(o); // ['a', 'b']
```

`Object.keys`, `Object.values`, `Object.entries`, `JSON.stringify` et `for...in`
suivent tous cet ordre.

## Copier : une seule couche

```js
const source = { a: 1, nested: { v: 1 } };

const spread = { ...source }; // copie superficielle
const target = Object.assign({}, source); // idem, en plus verbeux
source.nested.v = 2;
spread.nested.v; // 2 — la référence est partagée
target.nested.v; // 2 aussi
```

`Object.assign(cible, ...sources)` écrit dans sa cible et **renvoie la cible** :
`Object.assign(a, b)` modifie `a`. Le spread et `Object.assign` ne copient que les
propriétés propres et énumérables : un getter devient une valeur ordinaire, une
propriété `enumerable: false` disparaît.

| Besoin | Écriture |
|---|---|
| copie d'une couche | `{ ...o }` |
| copie vers un objet existant | `Object.assign(target, o)` |
| clés propres, non énumérables comprises | `Object.getOwnPropertyNames(o)` |
| symboles | `Object.getOwnPropertySymbols(o)` |

## Lire une clé

| Besoin | Écriture | Piège évité |
|---|---|---|
| la clé est-elle propre ? | `Object.hasOwn(o, 1)` | `1 in o` remonte le prototype |
| la valeur est-elle posée ? | `o.a !== undefined` | confond une clé absente et une clé à `undefined` |
| descendre un chemin | `o?.a?.b` | `o?.a.b` lève si `a` vaut `null` |
| valeur de repli | `o.a ?? 0` | `o.a \|\| 0` écrase `0`, `''` et `false` |

`delete o.a` retire la clé ; `o.a = undefined` la garde et la fait compter dans
`Object.keys`. Les deux rendent `o.a === undefined`.

## Compter et énumérer

```js
const o = { a: 1, b: 2 };
Object.keys(o); // ['a', 'b']
Object.values(o); // [1, 2]
Object.entries(o); // [['a', 1], ['b', 2]]
Object.keys(o).length; // 2 — les clés propres seulement
```

`Object.keys` ne rend que les clés propres et énumérables ; `for...in` y ajoute les
clés héritées. Un objet construit sur un prototype compte donc plus de clés qu'il
n'en possède.

## Construire

```js
const o = { a: 1 };
const key = 'id';
const copy = { ...o, [key]: 42, extra: true }; // { a: 1, id: 42, extra: true }

Object.fromEntries([
	['a', 1],
	['b', 2]
]); // { a: 1, b: 2 }
Object.entries(o).map(([k, v]) => [v, k]); // [[1, 'a']] — paires inversées
```

`Object.fromEntries` reconstruit un objet depuis des paires : c'est l'outil pour
transformer les clés sans muter la source.

## JSON n'est pas un clone

```js
const o = { d: new Date(0), f() {}, n: NaN, u: undefined };
JSON.stringify(o); // '{"d":"1970-01-01T00:00:00.000Z","n":null}'
```

Le passage par `JSON` perd les dates (une chaîne ISO), les fonctions et
`undefined` (les clés disparaissent), et transforme `NaN` et `Infinity` en `null`.
Un aller-retour `JSON` ne remplace pas une copie en profondeur écrite à la main.

## Geler n'est pas figer le fond

```js
const o = Object.freeze({ inner: { v: 1 } });
o.inner.v = 2; // 2 — l'objet imbriqué n'est pas gelé
Object.isFrozen(o); // true
```

`Object.freeze` gèle les propriétés de premier niveau ; `Object.seal` interdit
l'ajout et la suppression mais laisse réécrire une propriété existante. En mode
strict, écrire dans une propriété gelée lève un `TypeError` ; en mode non strict,
l'écriture est ignorée en silence — la valeur ne change dans aucun des deux cas.
