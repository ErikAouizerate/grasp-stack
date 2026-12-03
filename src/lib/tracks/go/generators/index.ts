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

/** A whole-number division truncates toward zero, and it does not round. */
function genDivision(rng: Rng, l: Localizer): DrawnQuestion {
	const left = randInt(7, 40, rng);
	const right = randInt(2, 9, rng);
	const source = `${left} / ${right}`;
	const truncated = Math.trunc(left / right);
	const rounded = Math.round(left / right);
	return build(truncated, [rounded, (left / right).toFixed(1), truncated + 1, truncated - 1], rng, {
		prompt: l({
			fr: `Que vaut \`${source}\` quand les deux opérandes sont des \`int\` ?`,
			en: `What is \`${source}\` when both operands are \`int\`?`
		}),
		why: l({
			fr: 'Entre deux entiers, `/` tronque vers zéro : le reste est perdu, sans arrondi.',
			en: 'Between two integers, `/` truncates toward zero: the remainder is dropped, not rounded.'
		}),
		mono: true
	});
}

/** `len` counts bytes; each non-ASCII rune takes several of them. */
function genRuneCount(rng: Rng, l: Localizer): DrawnQuestion {
	const word = pick(['héllo', 'naïve', 'über', 'café', 'déjà'], rng);
	const bytes = [...new TextEncoder().encode(word)].length;
	const runes = [...word].length;
	return build(bytes, [runes, bytes + 2, bytes - 1, runes - 1], rng, {
		prompt: l({
			fr: `Que vaut \`len("${word}")\` ?`,
			en: `What is \`len("${word}")\`?`
		}),
		why: l({
			fr: '`len` sur une chaîne compte les octets, pas les caractères : l’accent en occupe deux.',
			en: '`len` on a string counts bytes, not characters: the accented letter takes two.'
		}),
		mono: true
	});
}

/** A float-to-int conversion truncates too, and it never rounds. */
function genConversion(rng: Rng, l: Localizer): DrawnQuestion {
	const whole = randInt(2, 9, rng);
	const decimal = pick([3, 5, 7, 9], rng);
	const value = Number(`${whole}.${decimal}`);
	return build(whole, [whole + 1, `${whole}.${decimal}`, whole - 1], rng, {
		prompt: l({
			fr: `Que vaut \`int(f)\` avec \`var f float64 = ${value}\` ?`,
			en: `What is \`int(f)\` with \`var f float64 = ${value}\`?`
		}),
		why: l({
			fr: 'Sur une variable, la conversion vers `int` tronque la partie décimale : aucun arrondi n’est fait.',
			en: 'On a variable, converting to `int` truncates the fractional part: nothing is rounded.'
		}),
		mono: true
	});
}

/** Name a drawing with the level it writes at, so the level filter still works. */
const at = (level: Level, draw: Generator): LeveledGenerator => ({ level, draw });

export const generators: Record<string, LeveledGenerator[]> = {
	types: [at('facile', genDivision), at('facile', genConversion)],
	strings: [at('moyen', genRuneCount)]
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
