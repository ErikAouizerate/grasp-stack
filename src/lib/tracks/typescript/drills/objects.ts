import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Valeurs par défaut', en: 'Default values' },
		signature: 'function withDefault<T extends object>(value: Partial<T>, defaults: T): T {',
		prompt: {
			fr: 'Complète `value` avec `defaults` : ce que l’appelant fournit gagne.',
			en: 'Fill `value` from `defaults`: what the caller provides wins.'
		},
		examples: [
			['withDefault({ a: 1 }, { a: 0, b: 2 })', '{"a":1,"b":2}'],
			['withDefault({}, { a: 0 })', '{"a":0}']
		],
		solution: 'return { ...defaults, ...value };',
		hints: [
			{
				fr: 'Deux objets à fusionner, la priorité décidant de l’ordre.',
				en: 'Two objects to merge, priority deciding the order.'
			},
			{
				fr: 'Un spread dans l’autre : le dernier écrase les clés déjà posées.',
				en: 'One spread inside the other: the last one overwrites keys already set.'
			}
		],
		why: {
			fr: 'L’ordre compte : `{ ...defaults, ...value }` laisse `value` gagner, l’inverse écraserait l’appelant.',
			en: 'Order matters: `{ ...defaults, ...value }` lets `value` win, the reverse would override the caller.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Sous-ensemble de clés', en: 'Subset of keys' },
		setup: ['type Source = { id: number; name?: string };'],
		signature:
			'function pick<T extends object, K extends keyof T>(value: T, keys: K[]): Pick<T, K> {',
		prompt: {
			fr: 'Rends un objet ne gardant que les clés demandées ; une clé absente est ignorée.',
			en: 'Return an object keeping only the requested keys; a missing key is ignored.'
		},
		examples: [
			['pick<Source, "id" | "name">({ id: 1, name: "ada" }, ["id", "name"])', '{"id":1,"name":"ada"}'],
			['pick<Source, "name">({ id: 1 }, ["name"])', '{}']
		],
		solution: [
			'const out = {} as Pick<T, K>;',
			'for (const key of keys) {',
			'\tif (key in value) out[key] = value[key];',
			'}',
			'return out;'
		].join('\n'),
		hints: [
			{
				fr: 'Un objet se construit clé par clé, et une clé demandée peut ne pas exister.',
				en: 'An object is built key by key, and a requested key may not exist.'
			},
			{
				fr: '`in` teste la présence avant d’affecter ; l’accumulateur a le type `Pick<T, K>`.',
				en: '`in` tests presence before assigning; the accumulator has type `Pick<T, K>`.'
			}
		],
		why: {
			fr: '`Pick` est un type : à l’exécution, c’est la boucle qui décide des clés réellement copiées. Sans clé copiée, `out` reste `{}`… et un `undefined` explicite disparaît au passage.',
			en: '`Pick` is a type: at runtime the loop decides which keys are really copied. With no key copied, `out` stays `{}` — and an explicit `undefined` vanishes on the way.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Compter les mots', en: 'Count words' },
		signature: 'function tally(words: string[]): Record<string, number> {',
		prompt: {
			fr: 'Compte chaque mot, en créant la case au premier passage.',
			en: 'Count every word, creating the entry on first sight.'
		},
		examples: [
			['tally(["a", "b", "a"])', '{"a":2,"b":1}'],
			['tally([])', '{}']
		],
		solution: [
			'const counts: Record<string, number> = {};',
			'for (const word of words) {',
			'\tcounts[word] = (counts[word] ?? 0) + 1;',
			'}',
			'return counts;'
		].join('\n'),
		hints: [
			{
				fr: 'Un objet accumule, mais une clé inconnue rend `undefined`, pas zéro.',
				en: 'An object accumulates, but an unknown key gives `undefined`, not zero.'
			},
			{
				fr: '`??` fournit le zéro de départ, puis l’affectation écrit la nouvelle valeur.',
				en: '`??` provides the starting zero, then the assignment writes the new value.'
			}
		],
		why: {
			fr: 'Sans `?? 0`, `undefined + 1` vaut `NaN` et le compteur est perdu dès le premier passage.',
			en: 'Without `?? 0`, `undefined + 1` is `NaN` and the counter is lost on the first pass.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Forme attendue', en: 'Expected shape' },
		signature: 'function area(box: { w: number; h: number }): number {',
		prompt: {
			fr: 'Calcule l’aire ; l’objet reçu peut porter d’autres champs.',
			en: 'Compute the area; the object received may carry other fields.'
		},
		examples: [
			['area({ w: 2, h: 3 })', '6'],
			['area(Object.assign({ w: 1, h: 4, label: "x" }, {}))', '4']
		],
		solution: 'return box.w * box.h;',
		hints: [
			{
				fr: 'Le type décrit ce dont la fonction a besoin, pas tout ce que l’objet contient.',
				en: 'The type describes what the function needs, not everything the object holds.'
			},
			{
				fr: 'Deux champs, une multiplication.',
				en: 'Two fields, one multiplication.'
			}
		],
		why: {
			fr: 'Le typage est structurel : un objet plus large passe, et le champ en trop est simplement ignoré.',
			en: 'Typing is structural: a wider object passes, and the extra field is simply ignored.'
		}
	})
];
