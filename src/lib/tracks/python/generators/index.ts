import { defaultLocale } from '../../../i18n/index.ts';
import type { GeneratedQuestion, Level, Localized, Rng } from '../../../types.ts';
import { pick, randInt, shuffled } from '../../../random.ts';
import { localized } from '../localized.ts';

/** Resolve the `{ fr, en }` prose of a generator to the locale being drawn. */
type Localizer = (value: Localized) => string;

/** A generator: draws one question, with its prose already resolved. */
type Generator = (rng: Rng, l: Localizer) => DrawnQuestion;

/** A generator and the level it writes at. */
type LeveledGenerator = { level: Level; draw: Generator };

type DrawnQuestion = Omit<GeneratedQuestion, 'level' | 'theme'>;

/**
 * Build a 4-option question around a known correct value.
 *
 * The distractors are the generator's job: there is deliberately no filler
 * ("none of these answers") to pad a short list — a question that cannot offer
 * three plausible wrong values has no business being asked. `npm run check`
 * fuzzes every generator, so a short list fails there, not in front of a user.
 */
function build(
	correct: string | number,
	distractors: (string | number)[],
	rng: Rng,
	extra: Pick<GeneratedQuestion, 'prompt' | 'why' | 'mono' | 'code' | 'tags'>
): DrawnQuestion {
	const options = [String(correct)];
	for (const d of distractors) {
		const value = String(d);
		if (!options.includes(value)) options.push(value);
	}
	if (options.length < 4) {
		throw new Error(
			`generated question has ${options.length} options, expected 4: ${options.join(' | ')}`
		);
	}
	return { options: options.slice(0, 4), answer: 0, ...extra };
}

const floorDiv = (a: number, b: number) => Math.floor(a / b);
const pyMod = (a: number, b: number) => a - b * Math.floor(a / b);
const evenRound = (v: number) => 2 * Math.round(v / 2);

function genFloorMod(rng: Rng, l: Localizer): DrawnQuestion {
	const a = pick([-11, -9, -8, -7, -6, -5, -4, 4, 5, 6, 7, 8, 9, 11], rng);
	const divisor = pick([-6, -5, -4, -3, 3, 4, 5, 6], rng);
	const op = rng() < 0.5 ? '//' : '%';
	const correct = op === '//' ? floorDiv(a, divisor) : pyMod(a, divisor);
	const truncated = op === '//' ? Math.trunc(a / divisor) : a - divisor * Math.trunc(a / divisor);
	return build(correct, [truncated, -correct, correct + 1, correct - 1, correct + 2], rng, {
		prompt: l({
			fr: `Que vaut \`${a} ${op} ${divisor}\` ?`,
			en: `What is \`${a} ${op} ${divisor}\`?`
		}),
		why:
			op === '//'
				? l({
						fr: 'La division entière arrondit vers le bas (plancher), jamais vers zéro.',
						en: 'Integer division rounds down (floor), never toward zero.'
					})
				: l({
						fr: 'Le modulo suit le signe du diviseur : `a % b == a - b * (a // b)`.',
						en: 'Modulo follows the sign of the divisor: `a % b == a - b * (a // b)`.'
					}),
		mono: true
	});
}

function genRound(rng: Rng, l: Localizer): DrawnQuestion {
	const base = randInt(-6, 6, rng);
	const value = base + 0.5;
	const correct = evenRound(value);
	return build(correct, [Math.round(value), correct + 1, correct - 1, correct + 2], rng, {
		prompt: l({ fr: `Que vaut \`round(${value})\` ?`, en: `What is \`round(${value})\`?` }),
		why: l({
			fr: "`round` arrondit au pair le plus proche quand la valeur est exactement à mi-chemin (banker's rounding).",
			en: "`round` goes to the nearest even value when the value is exactly halfway (banker's rounding)."
		}),
		mono: true
	});
}

function genIntTrunc(rng: Rng, l: Localizer): DrawnQuestion {
	const sign = rng() < 0.5 ? -1 : 1;
	const value = sign * (randInt(0, 40, rng) + randInt(1, 99, rng) / 100);
	const correct = Math.trunc(value);
	return build(
		correct,
		[Math.floor(value), Math.ceil(value), correct + 1, correct - 1, correct + 2],
		rng,
		{
			prompt: l({ fr: `Que vaut \`int(${value})\` ?`, en: `What is \`int(${value})\`?` }),
			why: l({
				fr: '`int()` sur un float tronque vers zéro : il ne regarde même pas les décimales.',
				en: '`int()` on a float truncates toward zero: it does not even look at the decimals.'
			}),
			mono: true
		}
	);
}

function genSlice(rng: Rng, l: Localizer): DrawnQuestion {
	const xs: number[] = [];
	while (xs.length < 6) {
		const value = randInt(0, 9, rng);
		if (!xs.includes(value)) xs.push(value);
	}
	const a = randInt(-6, 4, rng);
	const b = randInt(a + 1, 6, rng);
	const correct = JSON.stringify(xs.slice(a, b)).replaceAll(',', ', ');
	const inclusive = JSON.stringify(xs.slice(a, b + 1)).replaceAll(',', ', ');
	const reversed = JSON.stringify([...xs.slice(a, b)].reverse()).replaceAll(',', ', ');
	return build(
		correct,
		[
			inclusive,
			reversed,
			JSON.stringify(xs.slice(b, a)),
			JSON.stringify(xs),
			JSON.stringify(xs.slice(0, 1)),
			JSON.stringify(xs.slice(-2))
		],
		rng,
		{
			prompt: l({
				fr: `xs = [${xs.join(', ')}]. Que vaut \`xs[${a}:${b}]\` ?`,
				en: `xs = [${xs.join(', ')}]. What is \`xs[${a}:${b}]\`?`
			}),
			why: l({
				fr: "La borne de fin est exclue ; les bornes négatives comptent depuis la fin et ne lèvent pas d'erreur.",
				en: 'The end bound is excluded; negative bounds count from the end and never raise an error.'
			}),
			mono: true
		}
	);
}

function genRangeLen(rng: Rng, l: Localizer): DrawnQuestion {
	const a = randInt(-5, 5, rng);
	const b = a + randInt(4, 16, rng);
	const step = randInt(1, 4, rng);
	const correct = Math.max(0, Math.ceil((b - a) / step));
	return build(
		correct,
		[Math.floor((b - a) / step), correct + 1, Math.max(0, correct - 1), correct + 2],
		rng,
		{
			prompt: l({
				fr: `Que vaut \`len(range(${a}, ${b}, ${step}))\` ?`,
				en: `What is \`len(range(${a}, ${b}, ${step}))\`?`
			}),
			why: l({
				fr: '`range` exclut la borne de fin ; `len` compte les pas effectivement générés.',
				en: '`range` excludes the end bound; `len` counts the steps actually generated.'
			}),
			mono: true
		}
	);
}

function genStrPad(rng: Rng, l: Localizer): DrawnQuestion {
	const digits = String(randInt(1, 99, rng));
	const width = digits.length + randInt(1, 3, rng);
	const method = pick(['zfill', 'ljust', 'rjust'], rng);
	const correct =
		method === 'zfill'
			? digits.padStart(width, '0')
			: method === 'ljust'
				? digits.padEnd(width, ' ')
				: digits.padStart(width, ' ');
	return build(
		`'${correct}'`,
		[
			`'${digits.padStart(width, ' ')}'`,
			`'${digits.padEnd(width, ' ')}'`,
			`'${digits.padStart(width, '0')}'`,
			`'${digits}'`
		],
		rng,
		{
			prompt: l({
				fr: `Que vaut \`'${digits}'.${method}(${width})\` ?`,
				en: `What is \`'${digits}'.${method}(${width})\`?`
			}),
			why:
				method === 'zfill'
					? l({
							fr: '`zfill` complète à gauche avec des zéros.',
							en: '`zfill` pads on the left with zeros.'
						})
					: method === 'ljust'
						? l({
								fr: '`ljust` complète à droite (left justify).',
								en: '`ljust` pads on the right (left justify).'
							})
						: l({
								fr: '`rjust` complète à gauche (right justify).',
								en: '`rjust` pads on the left (right justify).'
							}),
			mono: true
		}
	);
}

const setUnion = (a: number[], b: number[]) => [...new Set([...a, ...b])].sort((x, y) => x - y);
const setInter = (a: number[], b: number[]) => a.filter((x) => b.includes(x)).sort((x, y) => x - y);
const setDiff = (a: number[], b: number[]) => a.filter((x) => !b.includes(x)).sort((x, y) => x - y);
const setSym = (a: number[], b: number[]) =>
	[...setDiff(a, b), ...setDiff(b, a)].sort((x, y) => x - y);
const showSet = (xs: number[]) => (xs.length === 0 ? 'set()' : `{${xs.join(', ')}}`);

function genSetOp(rng: Rng, l: Localizer): DrawnQuestion {
	const a = [...new Set(Array.from({ length: 5 }, () => randInt(1, 12, rng)))].sort(
		(x, y) => x - y
	);
	// A distinct b, or two of the four operations would collapse onto the same
	// answer and the question would not have three wrong options left.
	let b = [...new Set(Array.from({ length: 4 }, () => randInt(1, 12, rng)))].sort((x, y) => x - y);
	while (b.join() === a.join()) {
		b = [...new Set(Array.from({ length: 4 }, () => randInt(1, 12, rng)))].sort((x, y) => x - y);
	}
	const op = pick(['|', '&', '-'], rng);
	const correct = op === '|' ? setUnion(a, b) : op === '&' ? setInter(a, b) : setDiff(a, b);
	return build(
		showSet(correct),
		[
			showSet(setUnion(a, b)),
			showSet(setInter(a, b)),
			showSet(setDiff(a, b)),
			showSet(setSym(a, b)),
			showSet(setDiff(b, a)),
			showSet(a),
			showSet(b)
		],
		rng,
		{
			prompt: l({
				fr: `Que vaut \`${showSet(a)} ${op} ${showSet(b)}\` ?`,
				en: `What is \`${showSet(a)} ${op} ${showSet(b)}\`?`
			}),
			why: l({
				fr: '`|` union, `&` intersection, `-` différence : les sets ne gardent aucune position.',
				en: '`|` union, `&` intersection, `-` difference: sets keep no position.'
			}),
			mono: true
		}
	);
}

function genUnpack(rng: Rng, l: Localizer): DrawnQuestion {
	const xs = Array.from({ length: randInt(4, 5, rng) }, () => randInt(0, 20, rng));
	const correct = JSON.stringify(xs.slice(1, -1)).replaceAll(',', ', ');
	const withoutLast = JSON.stringify(xs.slice(0, -1)).replaceAll(',', ', ');
	const fromFirst = JSON.stringify(xs.slice(1)).replaceAll(',', ', ');
	return build(
		correct,
		[withoutLast, fromFirst, JSON.stringify([xs[0]]), JSON.stringify(xs)],
		rng,
		{
			prompt: l({
				fr: `xs = [${xs.join(', ')}]. Après \`first, *middle, last = xs\`, que vaut \`middle\` ?`,
				en: `xs = [${xs.join(', ')}]. After \`first, *middle, last = xs\`, what is \`middle\`?`
			}),
			why: l({
				fr: "`*middle` capture tout ce qui n'est pas explicitement nommé, sous forme de liste.",
				en: '`*middle` captures everything that is not explicitly named, as a list.'
			}),
			mono: true
		}
	);
}

function genZipLen(rng: Rng, l: Localizer): DrawnQuestion {
	const m = randInt(2, 6, rng);
	const n = m + pick([-1, 1, 2, 3], rng);
	return build(Math.min(m, n), [m, n, m + n, m + n + 1], rng, {
		prompt: l({
			fr: `a contient ${m} éléments et b en contient ${n}. Que vaut \`len(list(zip(a, b)))\` ?`,
			en: `a has ${m} elements and b has ${n}. What is \`len(list(zip(a, b)))\`?`
		}),
		why: l({
			fr: "`zip` s'arrête au plus court des itérables.",
			en: '`zip` stops at the shortest of the iterables.'
		}),
		mono: true
	});
}

function genNumpyBroadcast(rng: Rng, l: Localizer): DrawnQuestion {
	const m = randInt(2, 5, rng);
	const n = randInt(2, 5, rng);
	return build(`(${m}, ${n})`, [`(${m}, 1)`, `(${1}, ${n})`, `(${m * n},)`, `(${n}, ${m})`], rng, {
		prompt: l({
			fr: `Que vaut \`(a + b).shape\` si \`a.shape == (${m}, 1)\` et \`b.shape == (1, ${n})\` ?`,
			en: `What is \`(a + b).shape\` if \`a.shape == (${m}, 1)\` and \`b.shape == (1, ${n})\`?`
		}),
		why: l({
			fr: "Le broadcasting aligne les dimensions de taille 1 sur l'autre opérande : `(m, 1) + (1, n)` donne `(m, n)`.",
			en: 'Broadcasting aligns size-1 dimensions with the other operand: `(m, 1) + (1, n)` gives `(m, n)`.'
		}),
		mono: true
	});
}

function genNumpyAxis(rng: Rng, l: Localizer): DrawnQuestion {
	const m = randInt(2, 5, rng);
	let n = randInt(2, 5, rng);
	while (n === m) n = randInt(2, 6, rng);
	const axis = pick([0, 1], rng);
	const correct = axis === 0 ? `(${n},)` : `(${m},)`;
	return build(correct, [`(${m},)`, `(${n},)`, `(${m}, ${n})`, `(${n}, ${m})`, '()'], rng, {
		prompt: l({
			fr: `a a la forme (${m}, ${n}). Que vaut \`a.mean(axis=${axis}).shape\` ?`,
			en: `a has shape (${m}, ${n}). What is \`a.mean(axis=${axis}).shape\`?`
		}),
		why: l({
			fr: `\`axis=${axis}\` réduit l'axe ${axis}, donc cette dimension disparaît : il reste la dimension ${1 - axis}.`,
			en: `\`axis=${axis}\` reduces axis ${axis}, so that dimension disappears: the remaining dimension is ${1 - axis}.`
		}),
		mono: true
	});
}

function genDictGet(rng: Rng, l: Localizer): DrawnQuestion {
	const keys = ['a', 'b', 'c'];
	const d = Object.fromEntries(keys.map((k) => [k, randInt(1, 30, rng)]));
	const fallback = randInt(100, 300, rng);
	const missing = pick(['x', 'y', 'z'], rng);
	return build(fallback, [0, d.b ?? 0, `'${fallback}'`, 'KeyError', fallback + 1], rng, {
		prompt: l({
			fr: `d = ${JSON.stringify(d).replaceAll('"', "'")}. Que vaut \`d.get('${missing}', ${fallback})\` ?`,
			en: `d = ${JSON.stringify(d).replaceAll('"', "'")}. What is \`d.get('${missing}', ${fallback})\`?`
		}),
		why: l({
			fr: "`get(clé, défaut)` renvoie le défaut sans lever d'erreur et sans insérer la clé.",
			en: '`get(key, default)` returns the default without raising an error and without inserting the key.'
		}),
		mono: true
	});
}

function genCounter(rng: Rng, l: Localizer): DrawnQuestion {
	const vocabulary = ['pluie', 'vent', 'neige', 'soleil', 'orage'];
	const chosen = [...new Set(Array.from({ length: 3 }, () => pick(vocabulary, rng)))];
	const counts: [string, number][] = chosen.map((word) => [word, randInt(1, 4, rng)]);
	const top = counts.reduce((best, cur) => (cur[1] > best[1] ? cur : best), counts[0]);
	const words = counts.flatMap(([word, count]) => Array.from({ length: count }, () => word));
	const correct = `('${top[0]}', ${top[1]})`;
	const distractors = counts
		.filter((entry) => entry !== top)
		.map(([word, count]) => `('${word}', ${count})`)
		.concat([
			`('${top[0]}', ${top[1] - 1})`,
			`('${top[0]}', ${top[1] + 1})`,
			`('${top[0]}', ${top[1] + 2})`
		]);
	return build(correct, distractors, rng, {
		prompt: l({
			fr: `words = [${words.map((w) => `'${w}'`).join(', ')}]. Que vaut \`Counter(words).most_common(1)[0]\` ?`,
			en: `words = [${words.map((w) => `'${w}'`).join(', ')}]. What is \`Counter(words).most_common(1)[0]\`?`
		}),
		why: l({
			fr: '`most_common(1)` renvoie le couple `(élément, compte)` le plus fréquent.',
			en: '`most_common(1)` returns the most frequent `(element, count)` pair.'
		}),
		mono: true
	});
}

function genFstring(rng: Rng, l: Localizer): DrawnQuestion {
	const value = randInt(5, 999, rng);
	const width = String(value).length + randInt(1, 3, rng);
	const correct = value.toString().padStart(width, '0');
	return build(
		correct,
		[
			value.toString(),
			value.toString().padEnd(width, '0'),
			value.toString().padStart(width - 1, '0'),
			value.toString().padStart(width + 1, '0'),
			`0${value}`
		],
		rng,
		{
			prompt: l({
				fr: `Que vaut \`f"{${value}:0${width}d}"\` ?`,
				en: `What is \`f"{${value}:0${width}d}"\`?`
			}),
			why: l({
				fr: "`0` devant la largeur remplit de zéros à gauche jusqu'à la largeur demandée.",
				en: 'The `0` before the width pads with zeros on the left up to the requested width.'
			}),
			mono: true
		}
	);
}

function genBool(rng: Rng, l: Localizer): DrawnQuestion {
	const samples = [
		{ expr: "''", value: false },
		{ expr: "'0'", value: true },
		{ expr: '[]', value: false },
		{ expr: '[0]', value: true },
		{ expr: '0.0', value: false },
		{ expr: 'None', value: false },
		{ expr: "'False'", value: true },
		{ expr: '{}', value: false },
		{ expr: 'set()', value: false },
		{ expr: '(0,)', value: true },
		{ expr: '0', value: false },
		{ expr: "' '", value: true }
	];
	const sample = pick(samples, rng);
	const correct = sample.value ? 'True' : 'False';
	return build(correct, [sample.value ? 'False' : 'True', 'None', 'ValueError'], rng, {
		prompt: l({
			fr: `Que vaut \`bool(${sample.expr})\` ?`,
			en: `What is \`bool(${sample.expr})\`?`
		}),
		why: l({
			fr: 'Seules les collections vides, `0`, `""`, `None` et `False` sont falsy ; `"0"`, `"False"` et `[0]` sont truthy.',
			en: 'Only empty collections, `0`, `""`, `None` and `False` are falsy; `"0"`, `"False"` and `[0]` are truthy.'
		}),
		mono: true
	});
}

function genStrSlice(rng: Rng, l: Localizer): DrawnQuestion {
	const s = shuffledLetters(rng).slice(0, 6).join('');
	const a = randInt(-6, 4, rng);
	const b = randInt(a + 1, 6, rng);
	const correct = `'${s.slice(a, b)}'`;
	return build(
		correct,
		[
			`'${s.slice(a, b + 1)}'`,
			`'${[...s.slice(a, b)].reverse().join('')}'`,
			`'${s.slice(b, a)}'`,
			`'${s}'`,
			`'${[...s].reverse().join('')}'`,
			`'${s.slice(0, 2)}'`,
			`'${s.slice(-1)}'`
		],
		rng,
		{
			prompt: l({
				fr: `s = '${s}'. Que vaut \`s[${a}:${b}]\` ?`,
				en: `s = '${s}'. What is \`s[${a}:${b}]\`?`
			}),
			why: l({
				fr: "Comme pour les listes : borne de fin exclue, bornes négatives autorisées, jamais d'IndexError sur une tranche.",
				en: 'As with lists: the end bound is excluded, negative bounds are allowed, and a slice never raises IndexError.'
			}),
			mono: true
		}
	);
}

const shuffledLetters = (rng: Rng): string[] => shuffled([...'abcdef'], rng);

/** Name a drawing with the level it writes at, so the level filter still works. */
const at = (level: Level, draw: Generator): LeveledGenerator => ({ level, draw });

export const generators: Record<string, LeveledGenerator[]> = {
	bases: [
		at('moyen', genFloorMod),
		at('moyen', genRound),
		at('facile', genIntTrunc),
		at('facile', genBool)
	],
	chaines: [at('facile', genStrPad), at('moyen', genStrSlice)],
	listes: [at('moyen', genSlice), at('moyen', genUnpack)],
	'dicts-sets': [at('moyen', genSetOp), at('facile', genDictGet)],
	collections: [at('moyen', genCounter)],
	iteration: [at('facile', genZipLen), at('moyen', genFstring)],
	numpy: [at('difficile', genNumpyBroadcast), at('difficile', genNumpyAxis)],
	stdlib: [at('moyen', genRangeLen)]
};

/**
 * Draw `count` generated questions for a theme (may be fewer if no generator),
 * with the prose resolved for `lang`: the generators build their text at draw
 * time, so they receive a localizer rather than a locale.
 */
export function generateQuestions(
	theme: string,
	count: number,
	rng: Rng,
	lang = defaultLocale
): GeneratedQuestion[] {
	const l: Localizer = (value) => localized(value, lang);
	const pool = generators[theme];
	if (!pool?.length) return [];
	return Array.from({ length: count }, () => {
		const generator = pick(pool, rng);
		const question = generator.draw(rng, l);
		return { ...question, level: generator.level, theme, generated: true };
	});
}

/** Shuffle options and remap the answer index. */
export function shuffleOptions<Q extends GeneratedQuestion>(question: Q, rng: Rng): Q {
	const order = shuffled(
		question.options.map((_, index) => index),
		rng
	);
	return {
		...question,
		options: order.map((index) => question.options[index]),
		answer: order.indexOf(question.answer)
	};
}
