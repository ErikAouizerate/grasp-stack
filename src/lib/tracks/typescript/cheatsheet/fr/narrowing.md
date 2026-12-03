# Rétrécissement

Une union dit « l'un de ces types ». Un rétrécissement est le test qui dit
lequel, à cet endroit précis du code : `typeof`, `in`, `instanceof`, un test sur
une propriété discriminante. Le compilateur suit ta logique ; à l'exécution,
c'est le test qui décide, pas le type.

## `typeof` et ses angles morts

| Expression | `typeof` rend |
|---|---|
| `null` | `'object'` |
| `[]` | `'object'` |
| `(() => {})` | `'function'` |

```ts
function size(value: string | object | null) {
	if (typeof value === 'object') {
		// value : object | null — null passe le test
	}
}
```

`typeof null` vaut `'object'` : le test laisse passer `null`, il faut ajouter
`value !== null` pour écarter vraiment le vide. `typeof` ne distingue pas non
plus un tableau d'un objet : pour ça, `Array.isArray`.

## Un test de vérité écarte le falsy

`if (value)` suit la loi de JavaScript : `0`, `''`, `NaN`, `null`, `undefined`
et `false` sont faux. À l'exécution, le test les élimine tous ; dans le type,
seuls `null`, `undefined` et les littéraux faux disparaissent.

```ts
declare const value: string | number;
if (value) {
	value.trim(); // erreur : number est toujours possible
}
```

Le compilateur ne retire pas `number` sur un test de vérité, même si `0` est
faux : `string | number` reste `string | number`. Le piège inverse est à
l'exécution — un `5` passe le test, et `.trim()` sur un nombre lève une
`TypeError`.

## `in`, `instanceof`, `Array.isArray`

```ts
type Payload = { text: string } | { count: number };
function read(payload: Payload) {
	if ('text' in payload) return payload.text.toUpperCase(); // { text: string }
	return payload.count; // { count: number }
}
```

`in` rétrécit sur les propriétés **déclarées** par les membres de l'union. À
l'exécution, il interroge toute la chaîne de prototypes : une clé héritée rend
le test vrai sans que l'objet la porte.

`instanceof` interroge le prototype lui aussi, et il tient sa promesse sur les
vraies instances. Sur une donnée venue de `JSON.parse`, non :
`JSON.parse('{"at":"2024-01-01"}') instanceof Date` vaut `false`, quel que soit
le contenu. Une interface à droite ne compile même pas : pas de valeur.

`Array.isArray(value)` rétrécit à `any[]` : le conteneur est reconnu, le type
des éléments ne l'est pas.

## Unions discriminées et exhaustivité

```ts
type Shape = { kind: 'circle'; radius: number } | { kind: 'square'; size: number };
function area(shape: Shape): number {
	switch (shape.kind) {
		case 'circle':
			return Math.PI * shape.radius ** 2;
		case 'square':
			return shape.size ** 2;
		default:
			return assertNever(shape);
	}
}
function assertNever(value: never): never {
	throw new Error(String(value));
}
```

Le littéral de `kind` découpe l'union : chaque branche ne garde qu'un membre.
Dans un `default` qui ne reçoit plus rien, `shape` est `never` — et l'appel à
`assertNever` ne compile que dans ce cas. Ajouter une variante casse donc la
compilation à l'endroit exact où il faut la traiter : ce `default` ne protège
pas l'exécution, il protège le prochain commit.

## Les prédicats de type sont crus

```ts
function isText(value: unknown): value is string {
	return typeof value === 'string';
}
function lying(value: unknown): value is string {
	return true; // accepté : le corps n'est pas vérifié
}
```

`value is string` est une promesse, pas une preuve : le compilateur ne contrôle
pas le corps, et un prédicat qui ment fait passer n'importe quoi pour une
chaîne. Écris le test à un seul endroit, garde-le petit, relis-le comme du code
qui protège. `unknown` est le pendant sûr de `any` : `any` désactive le
contrôle, `unknown` accepte tout et refuse tout usage avant un test — le type
d'un `JSON.parse` non validé, à rétrécir avant la première lecture de champ.

## Un cast n'est pas un rétrécissement

`as` réécrit le type connu du compilateur, ne touche ni la valeur ni le
prototype, et ne teste rien : `value as string` ne rend pas `.toUpperCase()`
sûr. Un rétrécissement vient d'un test que l'exécution a réellement fait ; un
cast, d'une affirmation.

## Un rétrécissement ne survit pas à tout

```ts
let label: string | null = 'ada';
if (label !== null) {
	[1, 2].forEach(() => label.length); // label peut changer plus bas : erreur
}
label = null;
```

Un rétrécissement sur un `let` ne franchit pas la frontière d'un callback si la
variable peut encore être réassignée après : entre le test et l'appel, rien ne
garantit l'état. Ce qui tient : une `const`, une copie locale, ou un `let` dont
le test est la dernière écriture.
