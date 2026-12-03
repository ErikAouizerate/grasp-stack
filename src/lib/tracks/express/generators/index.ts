/**
 * Value-randomised question variants, one pool per theme.
 *
 * The pools stay deliberately small: an Express question worth asking is about
 * an order, a status or a stack position, and none of that is worth
 * randomising. What can vary without moving the trap is what `res.json` writes.
 */
import { defaultLocale } from '../../../i18n/index.ts';
import type { GeneratedQuestion, Level, Localized, Rng } from '../../../types.ts';
import { pick, shuffled } from '../../../random.ts';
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
 * three plausible wrong values has no business being asked. `pnpm run check`
 * fuzzes every generator, so a short list fails there, not in front of a user.
 */
function build(
	correct: string | number,
	distractors: (string | number)[],
	extra: Pick<GeneratedQuestion, 'prompt' | 'why' | 'mono' | 'code' | 'tags'>
): DrawnQuestion {
	const options = [String(correct)];
	for (const value of distractors.map(String)) {
		if (options.length < 4 && !options.includes(value)) options.push(value);
	}
	if (options.length < 4) {
		throw new Error(
			`generated question has ${options.length} options, expected 4: ${options.join(' | ')}`
		);
	}
	return { options, answer: 0, ...extra };
}

const at = (level: Level, draw: Generator): LeveledGenerator => ({ level, draw });

/**
 * What `res.json` writes, by the route: a value the language itself computes.
 * The traps are the dropped `undefined` and the ISO date, both of which
 * `JSON.stringify` decides, not Express.
 */
const BODIES: Record<string, unknown>[] = [
	{ ok: true, id: 7 },
	{ ok: true, note: undefined, id: 7 },
	{ at: new Date(0), id: 7 },
	{ tags: ['a'], id: 7 }
];

function genJsonBody(rng: Rng, l: Localizer): DrawnQuestion {
	const body = pick(BODIES, rng);
	const written = JSON.stringify(body);
	// The two wrong shapes people expect: the undefined key kept, or the date
	// left as a Date.
	const withUndefined = JSON.stringify({ ...body, note: null });
	const withDate = JSON.stringify({ ...body, at: 'Date' });
	return build(written, [withUndefined, withDate, JSON.stringify([body])], {
		prompt: l({
			fr: `Quel corps \`res.json(${source(body)})\` envoie-t-il ?`,
			en: `Which body does \`res.json(${source(body)})\` send?`
		}),
		why: l({
			fr: '`res.json` passe par `JSON.stringify` : une clé `undefined` disparaît, et une `Date` part en chaîne ISO.',
			en: '`res.json` goes through `JSON.stringify`: an `undefined` key disappears, and a `Date` leaves as an ISO string.'
		}),
		mono: true
	});
}

/** A JavaScript source form of the drawn body, for the prompt. */
function source(body: Record<string, unknown>): string {
	const entries = Object.entries(body).map(([key, value]) => {
		if (value instanceof Date) return `${key}: new Date(0)`;
		if (value === undefined) return `${key}: undefined`;
		return `${key}: ${JSON.stringify(value)}`;
	});
	return `{ ${entries.join(', ')} }`;
}

const generators: Record<string, LeveledGenerator[]> = {
	routing: [],
	middleware: [],
	errors: [],
	request: [],
	body: [],
	response: [at('moyen', genJsonBody)],
	routers: [],
	static: [],
	testing: [],
	traps: []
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
