# Annotations et inférence

Tu n'écris pas tous les types : le compilateur les déduit de la valeur, de
l'expression, du contexte. Une annotation n'est pas une formalité, c'est une
décision qui remplace cette déduction — parfois en élargissant ce que tu
voulais garder.

## `const` garde le littéral, `let` élargit

| Écrit | Type inféré |
|---|---|
| `const status = 'ok'` | `'ok'` |
| `let status = 'ok'` | `string` |
| `const xs = [1, 2]` | `number[]` |
| `const xs = [1, 'a']` | l'union des deux types, en tableau |
| `const cfg = { mode: 'dark' }` | `mode` élargi à `string` |

`const` interdit la réassignation : le littéral ne peut plus changer, il reste
le type. `let` autorise la réassignation, donc le type est élargi au type de
base. Un objet suit la même règle : la propriété d'un littéral est élargie au
type de base, sauf avec `as const`.

## `as const` fige les littéraux, en profondeur

```ts
const xs = ['a', 'b'] as const; // readonly ['a', 'b']
xs.push('c'); // erreur : pas de push sur un readonly

const deep = { level: { value: 1 } } as const;
deep.level.value; // type 1, et tout est readonly
```

`as const` est une affaire de types : le tableau n'est pas gelé à l'exécution,
seul son type devient en lecture seule. Un cast (`xs as unknown as string[]`)
suffit à passer outre, et il n'y a aucun `Object.freeze` derrière.

## L'annotation remplace l'inférence

```ts
const literal = 'ok'; // 'ok'
const widened: string = 'ok'; // string : l'annotation élargit

const cfg = { mode: 'dark' } as const; // { readonly mode: 'dark' }
const annotated: { mode: string } = { mode: 'dark' };
annotated.mode; // string, pas 'dark'
```

Une annotation ne complète pas ce que le compilateur a deviné, elle le
remplace : ce que tu déclares est ce que tu obtiens, même si la valeur est plus
précise. C'est volontaire, et c'est le prix à payer pour élargir sciemment un
champ (`string` plutôt que `'dark'`).

## `satisfies` vérifie sans remplacer

```ts
type Mode = 'light' | 'dark';

const checked = { mode: 'dark' } satisfies { mode: Mode }; // mode : 'dark'
const declared: { mode: Mode } = { mode: 'dark' }; // mode : Mode
```

`satisfies` contrôle la valeur contre un type et garde le type qu'elle avait
déjà ; l'annotation impose le sien au résultat. D'où l'usage : valider une
forme sans perdre le littéral que l'inférence avait gardé.

Trois choses à savoir :

- `satisfies` refuse aussi une clé en trop et une clé manquante dans un
  littéral frais ;
- il ne garde un littéral que si l'inférence le gardait déjà : la cible
  `{ port: number }` donne `port: number` à `{ port: 8080 }`, et garder `8080`
  demande `as const satisfies` ;
- les deux formes sont effacées à l'exécution : aucune validation, aucune
  conversion.

## Les paramètres ne s'infèrent jamais

```ts
function untyped(n) {
	return n * 2;
}
// erreur : le paramètre 'n' a implicitement le type 'any'

function double(n: number) {
	return n * 2; // retour inféré : number
}
```

Un paramètre n'a pas de valeur à sa déclaration : rien à inférer, donc `any`,
refusé par `noImplicitAny` (compris dans `strict`). Le type de retour, lui,
s'infère du corps : `function f(flag: boolean) { return flag ? 1 : 'one' }` a
pour type `number | string`, car les littéraux sont élargis en position de
retour. Pour garder `1 | 'one'`, il faut l'annoter ou écrire `as const` sur le
retour. Annote le retour d'une fonction exportée : le contrat est figé et une
branche contradictoire remonte à sa source.

## Le contexte type le callback

```ts
['a', 'b'].map((s) => s.toUpperCase()); // s : string
```

Un callback n'a pas besoin d'annotation quand il est passé directement à une
fonction typée : le type du paramètre vient de l'appelant. C'est le typage
contextuel, et il vaut pour `map`, `filter`, `forEach` et pour tes propres
paramètres de callback. Isole le callback dans une `const` et le contexte
disparaît : il faut alors l'annoter.

## Le réflexe

- annote ce qui est public (paramètres, retour exporté) et laisse le reste
  s'inférer ;
- `as const` quand tu veux garder des littéraux, `satisfies` quand tu veux
  vérifier une forme sans perdre le type inféré ;
- n'annote pas plus large qu'utile : `string` là où `'light' | 'dark'`
  suffisait supprime la vérification des fautes de frappe.
