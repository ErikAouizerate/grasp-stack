# Classes et modificateurs

Une classe TypeScript est une classe JavaScript avec des règles en plus, et
presque toutes disparaissent à la compilation. Ce qui protège vraiment : `#`.

## `private` est effacé

```ts
class User {
	private name: string;
	constructor(name: string) {
		this.name = name;
	}
}
JSON.stringify(new User('ada')); // '{"name":"ada"}'
```

Le champ est public, énuméré, sérialisé : le modificateur gêne celui qui écrit
dans le fichier, pas celui qui reçoit l’objet.

| Écrit | À l’exécution |
|---|---|
| `private name: string` | un champ public, énuméré |
| `#name: string` | un champ privé, invisible |
| `readonly id: number` | un champ mutable |

## `#` est vérifié par le moteur

```ts
class Vault {
	#secret = 1;
	static has(value: object) {
		return #secret in value;
	}
}
const vault = new Vault();
Object.keys(vault); // [] — JSON.stringify(vault) rend '{}'
Vault.has(vault); // true, Vault.has({}) vaut false
```

`#secret in value` est le seul test d’un champ privé, dans le corps de la classe.
De l’extérieur, un champ `#` n’a ni clé, ni valeur : `'#secret' in vault` est faux.

## Propriétés de paramètre et `readonly`

```ts
class Order {
	constructor(private total: number, readonly id: string) {}
}
const order = new Order(10, 'A1');
JSON.stringify(order); // '{"total":10,"id":"A1"}'
(order as { id: string }).id = 'B2'; // order.id vaut 'B2'
```

Une propriété de paramètre déclare le champ et l’assigne en une ligne : du
sucre. Node refuse la syntaxe en mode strip (`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`),
et `readonly` n’interdit que l’écriture dans le fichier, pas dans la mémoire.

## `abstract` et `implements`

```ts
abstract class Shape {
	abstract area(): number;
}
new Shape(); // erreur : abstract, le compilateur refuse
new (Shape as unknown as new () => Shape)(); // passe : classe ordinaire
```

À l’exécution, `Shape` est une classe ordinaire : rien ne vérifie que `area()` a
été implémentée. `extends` hérite pour de vrai ; `implements` ne tamponne qu’une
forme, n’hérite rien, et `instanceof Reader` reste impossible.

## Champs déclarés et ordre d’initialisation

```ts
class Base {
	get size(): number | undefined {
		return 42;
	}
}
class Box extends Base {
	size?: number; // déclaré, jamais initialisé
}
console.log(new Box().size); // undefined, pas 42
```

Avec `useDefineForClassFields` (cible ES2022), `size?: number` pose une propriété
propre valant `undefined` : elle masque le getter du prototype. Avec `false`, la
déclaration est effacée et le getter répond — même code, deux résultats.

Dans `new Child()`, l’ordre est fixe : les champs du parent, le corps de son
constructeur, puis, au retour de `super()`, les champs de l’enfant, puis son
corps : l’enfant lit un parent déjà initialisé, jamais l’inverse.

## `super`, `this` et `override`

```ts
class Counter {
	count = 0;
	bump() {
		return (this.count += 1);
	}
}
class Double extends Counter {
	bump() {
		super.bump();
		return super.bump();
	}
}
new Double().bump(); // 2 — this reste l’instance
const { bump } = new Counter();
bump(); // TypeError : this vaut undefined dans un module
```

`super.method()` remonte la chaîne, mais `this` reste l’instance appelante. Une
méthode détachée n’a plus de `this` : le site d’appel le décide.

`override` est effacé : il fait vérifier que la méthode existe dans le parent.
Sans lui — et sans `noImplicitOverride` — `overide greet()` crée une méthode
morte, et l’ancienne continue de répondre.
