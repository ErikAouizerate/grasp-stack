/**
 * Value-randomised question variants, one pool per theme.
 *
 * A generator draws one question around a computed correct value, with the
 * prose already resolved for the locale being rendered: the same logic serves
 * French and English, only the wording is translated. The level is declared by
 * the generator (`at(level, draw)`), so the level filter keeps working.
 *
 * The pools stay small on purpose: a Node question that is worth asking is
 * usually about an order of execution or a trap, and neither is worth
 * randomising. Bytes and `argv` are the two places where a value can vary
 * without the trap moving.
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

/** UTF-8 length of a string, the value `Buffer.byteLength(text, 'utf8')` returns. */
const utf8Length = (text: string): number =>
	[...text].reduce((sum, char) => {
		const code = char.codePointAt(0) ?? 0;
		return sum + (code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4);
	}, 0);

/** Accented text keeps `length` and the byte count apart. */
const TEXTS = ['café', 'naïve', 'crème', 'déjà vu', 'über'];

function genByteLength(rng: Rng, l: Localizer): DrawnQuestion {
	const text = pick(TEXTS, rng);
	const bytes = utf8Length(text);
	return build(bytes, [text.length, text.length * 2, bytes + 1], {
		prompt: l({
			fr: `Que vaut \`Buffer.byteLength('${text}', 'utf8')\` ?`,
			en: `What is \`Buffer.byteLength('${text}', 'utf8')\`?`
		}),
		why: l({
			fr: `Un caractère accenté prend deux octets en UTF-8 alors qu'il tient dans une unité UTF-16 : ${text.length} caractères, ${bytes} octets.`,
			en: `An accented character takes two bytes in UTF-8 while it fits one UTF-16 unit: ${text.length} characters, ${bytes} bytes.`
		}),
		mono: true
	});
}

const ARGS = [
	['build'],
	['build', '--watch'],
	['serve', '--port=3000'],
	['migrate', 'up', '--dry-run'],
	['lint', '--fix']
];

function genArgvLength(rng: Rng, l: Localizer): DrawnQuestion {
	const args = pick(ARGS, rng);
	const total = args.length + 2;
	const command = `node app.js ${args.join(' ')}`;
	return build(total, [args.length, args.length + 1, total + 1], {
		prompt: l({
			fr: `Lancé par \`${command}\`, que vaut \`process.argv.length\` ?`,
			en: `Started as \`${command}\`, what is \`process.argv.length\`?`
		}),
		why: l({
			fr: '`process.argv` commence par l’exécutable puis le script : les arguments utiles sont `argv.slice(2)`, et le nombre total inclut les deux.',
			en: '`process.argv` starts with the executable then the script: the useful arguments are `argv.slice(2)`, and the total count includes both.'
		}),
		mono: true
	});
}

const generators: Record<string, LeveledGenerator[]> = {
	modules: [],
	'event-loop': [],
	'async-patterns': [],
	errors: [],
	streams: [],
	filesystem: [],
	paths: [],
	process: [at('facile', genArgvLength)],
	buffers: [at('facile', genByteLength)],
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
