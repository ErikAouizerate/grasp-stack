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

/**
 * Build a 4-option question around a known correct value. The distractors are
 * the generator's job: no filler option, ever.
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

/** `Math.round` rounds halves toward +Infinity, not to the nearest even. */
const roundHalfUp = (value: number) => Math.floor(value + 0.5);

function genCoercion(rng: Rng, l: Localizer): DrawnQuestion {
	const left = pick(['2', '5', '7', '11', '12'], rng);
	const right = randInt(1, 9, rng);
	const concat = rng() < 0.5;
	const operator = concat ? '+' : '-';
	const source = `"${left}" ${operator} ${right}`;
	// The language computes the answer: no second implementation to drift.
	const correct = concat ? `${left}${right}` : Number(left) - right;
	const numeric = Number(left) + (concat ? right : -right);
	return build(
		concat ? `'${correct}'` : correct,
		[concat ? numeric : `'${numeric}'`, 'NaN', `'${left}${right}'`, numeric - 1, numeric + 1],
		rng,
		{
			prompt: l({
				fr: `Que vaut \`${source}\` ?`,
				en: `What is \`${source}\`?`
			}),
			why: concat
				? l({
						fr: 'Un opérande chaîne suffit : `+` concatène au lieu d’additionner.',
						en: 'One string operand is enough: `+` concatenates instead of adding.'
					})
				: l({
						fr: '`-` n’existe que pour les nombres : la chaîne est convertie avant le calcul.',
						en: '`-` only exists for numbers: the string is converted before the subtraction.'
					}),
			mono: true
		}
	);
}

function genRound(rng: Rng, l: Localizer): DrawnQuestion {
	// `-1` would make the value half a unit below zero, where every distractor
	// collapses onto the same two integers.
	const base = pick([-6, -5, -4, -3, -2, 0, 1, 2, 3, 4, 5], rng);
	const value = base + 0.5;
	const correct = roundHalfUp(value);
	return build(correct, [Math.trunc(value), correct - 1, correct + 1, -correct], rng, {
		prompt: l({
			fr: `Que vaut \`Math.round(${value})\` ?`,
			en: `What is \`Math.round(${value})\`?`
		}),
		why: l({
			fr: '`Math.round` arrondit les demi-entiers vers le haut, pas vers le pair le plus proche.',
			en: '`Math.round` rounds half values up, not to the nearest even integer.'
		}),
		mono: true
	});
}

function genParseInt(rng: Rng, l: Localizer): DrawnQuestion {
	const text = pick(['12px', '0x10', '08', '3.9', '42abc', '1e3'], rng);
	// Radix 10 always: the answer is what the drill-worthy call returns.
	const correct = Number.parseInt(text, 10);
	return build(
		correct,
		[
			Number(text),
			Number.parseFloat(text),
			Number.parseInt(text),
			correct + 1,
			correct - 1,
			correct + 2
		],
		rng,
		{
			prompt: l({
				fr: `Que vaut \`Number.parseInt("${text}", 10)\` ?`,
				en: `What is \`Number.parseInt("${text}", 10)\`?`
			}),
			why: l({
				fr: '`parseInt` lit un préfixe entier et s’arrête au premier caractère invalide ; avec la base 10, `0x` n’est pas de l’hexadécimal.',
				en: '`parseInt` reads an integer prefix and stops at the first invalid character; with radix 10, `0x` is not hexadecimal.'
			}),
			mono: true
		}
	);
}

function genSortDefault(rng: Rng, l: Localizer): DrawnQuestion {
	// A triple with at least one two-digit value: string order and numeric order
	// must differ, or the trap is not a trap.
	const values = pick(
		[
			[2, 10, 3],
			[3, 11, 2],
			[21, 4, 2],
			[100, 21, 3],
			[10, 2, 11],
			[5, 21, 100]
		],
		rng
	);
	const source = `[${values.join(', ')}].sort()`;
	const asStrings = [...values].sort();
	const asNumbers = [...values].sort((a, b) => a - b);
	return build(
		`'${asStrings.join(',')}'`,
		[`'${asNumbers.join(',')}'`, `[${asStrings.join(', ')}]`, `[${asNumbers.join(', ')}]`],
		rng,
		{
			prompt: l({ fr: `Que vaut \`${source}\` ?`, en: `What is \`${source}\`?` }),
			why: l({
				fr: 'Sans comparateur, `sort` compare les éléments comme des chaînes : `10` passe avant `2`.',
				en: 'Without a comparator, `sort` compares items as strings: `10` comes before `2`.'
			}),
			mono: true
		}
	);
}

/** Name a drawing with the level it writes at, so the level filter still works. */
const at = (level: Level, draw: Generator): LeveledGenerator => ({ level, draw });

export const generators: Record<string, LeveledGenerator[]> = {
	values: [at('moyen', genCoercion), at('moyen', genRound), at('moyen', genParseInt)],
	arrays: [at('moyen', genSortDefault)]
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
