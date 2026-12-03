import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Champ réellement privé', en: 'Really private field' },
		signature: 'class Bag {',
		prompt: {
			fr: 'Un sac de chaînes : `add` ajoute, `size` compte, et rien ne fuit à l’extérieur.',
			en: 'A bag of strings: `add` appends, `size` counts, and nothing leaks outside.'
		},
		examples: [
			['new Bag().size()', '0'],
			['Object.keys(new Bag())', '[]']
		],
		solution: [
			'#items: string[] = [];',
			'add(item: string): void {',
			'\tthis.#items.push(item);',
			'}',
			'size(): number {',
			'\treturn this.#items.length;',
			'}'
		].join('\n'),
		hints: [
			{
				fr: 'Le tableau ne doit pas apparaître comme une propriété de l’instance.',
				en: 'The array must not show up as a property of the instance.'
			},
			{
				fr: 'Un champ `#items` est invisible pour `Object.keys`, contrairement à un champ `private`.',
				en: 'A `#items` field is invisible to `Object.keys`, unlike a `private` field.'
			}
		],
		why: {
			fr: '`#` est une vraie propriété privée du moteur : elle n’est pas énumérable, et l’accès externe lève.',
			en: '`#` is a real engine-level private property: it is not enumerable, and outside access throws.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Propriétés de paramètre', en: 'Parameter properties' },
		signature: 'class User {',
		prompt: {
			fr: 'Un utilisateur dont le constructeur reçoit `id` et `label`, tous deux rangés en champs.',
			en: 'A user whose constructor receives `id` and `label`, both stored as fields.'
		},
		examples: [
			['new User(1, "ada").id', '1'],
			['"label" in new User(1, "ada")', 'true']
		],
		solution: [
			'constructor(',
			'\tpublic readonly id: number,',
			'\tprivate label: string',
			') {}'
		].join('\n'),
		hints: [
			{
				fr: 'Le constructeur peut déclarer les champs en même temps qu’il les reçoit.',
				en: 'The constructor can declare the fields as it receives them.'
			},
			{
				fr: 'Un modificateur devant un paramètre (`public`, `private`, `readonly`) crée le champ et l’affecte.',
				en: 'A modifier before a parameter (`public`, `private`, `readonly`) creates and assigns the field.'
			}
		],
		why: {
			fr: '`private` n’empêche rien à l’exécution : le champ `label` est bien là, et le test `in` le trouve.',
			en: '`private` prevents nothing at runtime: the `label` field is there, and the `in` test finds it.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Tour de chauffe', en: 'Warm-up lap' },
		signature: 'class Counter {',
		prompt: {
			fr: 'Un compteur qui part de zéro : `tick` incrémente et rend la nouvelle valeur.',
			en: 'A counter starting at zero: `tick` increments and returns the new value.'
		},
		examples: [
			['new Counter().tick()', '1'],
			['(() => { const c = new Counter(); c.tick(); return c.tick(); })()', '2']
		],
		solution: ['#count = 0;', 'tick(): number {', '\treturn ++this.#count;', '}'].join('\n'),
		hints: [
			{
				fr: 'L’état vit sur l’instance, pas dans une variable du module.',
				en: 'The state lives on the instance, not in a module variable.'
			},
			{
				fr: 'Un champ privé `#count` initialisé à zéro, puis `++` devant pour rendre la valeur incrémentée.',
				en: 'A private `#count` field initialised to zero, then a prefix `++` to return the incremented value.'
			}
		],
		why: {
			fr: '`++this.#count` rend la valeur déjà incrémentée ; `this.#count++` rendrait l’ancienne.',
			en: '`++this.#count` returns the already incremented value; `this.#count++` would return the old one.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Accesseur borné', en: 'Clamped accessor' },
		signature: 'class Level {',
		prompt: {
			fr: 'Un niveau exposé par un accesseur `value`, borné entre 0 et 10 par le setter.',
			en: 'A level exposed through a `value` accessor, clamped between 0 and 10 by the setter.'
		},
		examples: [
			['(() => { const l = new Level(); l.value = 15; return l.value; })()', '10'],
			['Object.keys(new Level())', '[]']
		],
		solution: [
			'#value = 0;',
			'get value(): number {',
			'\treturn this.#value;',
			'}',
			'set value(next: number) {',
			'\tthis.#value = Math.min(10, Math.max(0, next));',
			'}'
		].join('\n'),
		hints: [
			{
				fr: 'Un accesseur se lit comme une propriété, mais c’est un couple de méthodes.',
				en: 'An accessor is read like a property, but it is a pair of methods.'
			},
			{
				fr: '`get` et `set` sur le même nom, et le stockage dans un champ `#` séparé.',
				en: '`get` and `set` on the same name, with storage in a separate `#` field.'
			}
		],
		why: {
			fr: 'Les accesseurs vivent sur le prototype : `Object.keys` d’une instance ne montre que les champs propres.',
			en: 'Accessors live on the prototype: `Object.keys` on an instance only shows own fields.'
		}
	})
];
