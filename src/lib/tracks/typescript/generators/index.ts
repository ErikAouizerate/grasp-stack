/**
 * Value-randomised variants of the QCM: same trap, other values.
 *
 * A generator draws a question around a value the language itself can compute,
 * so the correct option is never written by hand twice. The prose is bilingual
 * and resolved at draw time, like every other seed. The `build` helper refuses
 * to pad a short option list: a generator that cannot come up with three
 * plausible wrong values throws, and `pnpm run check` fuzzes every generator.
 */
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

/** Build a 4-option question around a known correct value. The distractors are the generator's job: no filler option, ever. */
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

/**
 * `as` is a promise, not a conversion: in `x as number` the value keeps its
 * runtime type, so `+` still concatenates.
 */
function genAsCast(rng: Rng, l: Localizer): DrawnQuestion {
	const text = pick(['5', '7', '12', '40'], rng);
	const addend = randInt(2, 9, rng);
	const source = `('${text}' as unknown as number) + ${addend}`;
	// The language computes the answer: no second implementation to drift.
	const concatenated = `${text}${addend}`;
	const sum = Number(text) + addend;
	return build(concatenated, [sum, sum + 1, `'${text}'`], rng, {
		prompt: l({
			fr: `Que vaut \`${source}\` ?`,
			en: `What does \`${source}\` evaluate to?`
		}),
		why: l({
			fr: '`as` ne convertit rien : à l’exécution, la valeur reste la chaîne, et `+` concatène.',
			en: '`as` converts nothing: at runtime `x` is still the string, and `+` concatenates.'
		}),
		mono: true,
		tags: ['erasure']
	});
}

/** A numeric enum with an explicit start: the members continue from there. */
function genEnumForward(rng: Rng, l: Localizer): DrawnQuestion {
	const start = pick([5, 10, 20, 100], rng);
	const source = `enum Http { Ok = ${start}, Created, Moved }`;
	const decided = String(start + 2);
	return build(decided, [String(start + 1), String(start + 3), '2'], rng, {
		prompt: l({
			fr: `Que vaut \`${source}\` : \`Http.Moved\` ?`,
			en: `In \`${source}\`, what is \`Http.Moved\`?`
		}),
		why: l({
			fr: 'Un membre sans valeur continue l’énumération : sans `=`, le suivant vaut le précédent plus un.',
			en: 'A member without a value continues the enum: without `=`, the next one is the previous plus one.'
		}),
		mono: true,
		tags: ['enums']
	});
}

/** A numeric enum keeps a reverse mapping; a string enum does not. */
function genEnumReverse(rng: Rng, l: Localizer): DrawnQuestion {
	const names = pick(
		[
			['Red', 'Green', 'Blue'],
			['Idle', 'Running', 'Done'],
			['Low', 'Medium', 'High']
		],
		rng
	);
	const index = randInt(0, 2, rng);
	const source = `enum Tone { ${names.join(', ')} }`;
	return build(`'${names[index]}'`, [`${index}`, `'${names[(index + 1) % 3]}'`, 'undefined'], rng, {
		prompt: l({
			fr: `Que vaut \`${source}\` : \`Tone[${index}]\` ?`,
			en: `In \`${source}\`, what is \`Tone[${index}]\`?`
		}),
		why: l({
			fr: 'Le mapping inverse est généré pour les membres numériques : l’index rend le nom.',
			en: 'The reverse mapping is emitted for numeric members: the index gives the name back.'
		}),
		mono: true,
		tags: ['enums']
	});
}

/** An optional property that is present but `undefined` is still a key. */
function genUndefinedKey(rng: Rng, l: Localizer): DrawnQuestion {
	const key = pick(['b', 'c', 'd'], rng);
	const source = `type Shape = { a: number; ${key}?: string }; const shape: Shape = { a: 1, ${key}: undefined };`;
	const decided = JSON.stringify(['a', key]);
	return build(decided, [JSON.stringify(['a']), JSON.stringify([key]), '`length: 2`'], rng, {
		prompt: l({
			fr: `Avec \`${source}\`, que vaut \`Object.keys(shape)\` ?`,
			en: `With \`${source}\`, what does \`Object.keys(shape)\` return?`
		}),
		why: l({
			fr: '`?` autorise l’absence, il ne supprime pas la clé : écrire `undefined` crée une propriété réelle.',
			en: '`?` allows the property to be missing, it does not remove the key: writing `undefined` creates a real one.'
		}),
		mono: true,
		tags: ['objects']
	});
}

/** Name a drawing with the level it writes at, so the level filter still works. */
const at = (level: Level, draw: Generator): LeveledGenerator => ({ level, draw });

export const generators: Record<string, LeveledGenerator[]> = {
	erasure: [at('moyen', genAsCast)],
	enums: [at('moyen', genEnumForward), at('facile', genEnumReverse)],
	traps: [at('moyen', genUndefinedKey)]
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
