# Mode strict et null

`strict: true` ne vérifie pas ton code : il active une famille de contrôles qui,
sans lui, restaient facultatifs. Chacun attrape un type de bug différent, et
chacun se coupe seul — c’est ce qui rend une base existante migrable.

## Une famille, pas un interrupteur

| Flag | Ce qu’il ajoute |
|---|---|
| `strictNullChecks` | `null` et `undefined` sortent des autres types |
| `noImplicitAny` | un `any` implicite devient une erreur |
| `strictFunctionTypes` | un paramètre de fonction ne se rétrécit pas |
| `strictPropertyInitialization` | un champ de classe doit être initialisé |

`strict: true` les active tous ; chacun reste réglable seul.

## Sans `strictNullChecks`

```ts
const name: string = null; // accepté sans le flag
name.length; // TypeError à l’exécution
```

Sans le flag, `null` et `undefined` sont membres de tous les types : n’importe
quelle valeur peut manquer, et le compilateur ne le dit jamais. Avec, `null`
n’entre dans `string` que si le type l’écrit (`string | null`), et chaque accès
demande un test.

## `??`, `?.`, `??=`

```ts
const config = { count: 0, name: '' };
console.log(config.count ?? 10); // 0
console.log(config.count || 10); // 10 — 0 est falsy
console.log(config.name ?? 'anon'); // ''
console.log(config.name || 'anon'); // 'anon' — la chaîne vide aussi
```

`||` remplace toute valeur falsy : `0`, `''`, `NaN` sont des valeurs voulues qui
disparaissent. `??` ne réagit qu’à `null` et `undefined`.

```ts
const user: { address?: { city?: string } } | null = null;
user?.address?.city; // undefined, sans lire address
const obj: { method?: () => void } = {};
obj.method?.(); // saute l’appel si method manque
```

Un `?.` qui court-circuite arrête toute la chaîne, pas seulement son segment.
`??=` n’écrit que sur `null` ou `undefined` : un `0` déjà présent reste intact.

## Indices et champs

```ts
const xs: number[] = [1, 2];
const first = xs[0]; // number | undefined avec noUncheckedIndexedAccess

class Box {
	value: number; // erreur : ni initialisé, ni affecté dans le constructeur
}
class Cache {
	private data!: Map<string, string>; // ! : le compilateur arrête de vérifier
}
```

Un indice peut sortir des bornes : le flag ajoute `undefined` à chaque accès
indexé, pas aux `for..of`. `strictPropertyInitialization` exige une
initialisation ou une affectation dans le constructeur, et son analyse reste
locale : une affectation faite dans une méthode appelée depuis le constructeur
ne compte pas. Le `!` est une promesse — si rien n’assigne avant la lecture,
l’instance porte `undefined` sous un type `number`.

## `exactOptionalPropertyTypes`

```ts
interface Options {
	timeout?: number;
}
const absent: Options = {};
const written: Options = { timeout: undefined }; // erreur avec le flag
```

Le flag sépare deux choses distinctes à l’exécution : clé absente, et clé
présente valant `undefined`. `'timeout' in written` vaut `true`,
`'timeout' in absent` vaut `false`. Sans le flag, les deux formes s’écrivent
pareil, et `Object.keys` diverge quand même.

## `JSON.parse` et `unknown`

```ts
const raw = '{"user":{"name":"ada"}}';
const data = JSON.parse(raw); // any : plus aucun contrôle
const safe: unknown = JSON.parse(raw); // unknown : test obligatoire
const name = (safe as { name: string }).name; // un cast, pas une validation
```

`JSON.parse` renvoie `any` : tout accès compile, y compris `data.user.name` sur
une réponse sans `user`. Annoter `unknown` force le test — `typeof`, un schéma —
et c’est le seul endroit du code qui protège d’une entrée fausse. Un cast ne
remplace pas ce test, il le supprime.
