/**
 * Value-randomised question variants, one pool per theme.
 *
 * A generator draws one question around a computed correct value, with the
 * prose already resolved for the locale being rendered: the same logic serves
 * French and English, only the wording is translated. The level is declared by
 * the generator (`at(level, draw)`), so the level filter keeps working.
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

const WORDS = ['bonjour', 'atlas', 'solaire', 'moteur', 'cactus', 'jardin', 'pelican'];

/** A three-part value whose parts are all different: `app-2024-03`. */
function triple(rng: Rng): string[] {
	const head = pick(WORDS, rng);
	const a = randInt(10, 99, rng);
	let b = randInt(10, 99, rng);
	if (b === a) b = a + 1;
	return [head, String(a), String(b)];
}

/** `${#v}`: the length, not the number of characters of something else. */
function genLength(rng: Rng, l: Localizer): DrawnQuestion {
	const word = pick(WORDS, rng);
	const length = word.length;
	return build(
		length,
		[length + 1, length - 1, length * 2, 0],
		{
			prompt: l({
				fr: `Après \`v=${word}\`, que vaut \`\${#v}\` ?`,
				en: `After \`v=${word}\`, what is \`\${#v}\`?`
			}),
			why: l({
				fr: '`${#v}` donne la longueur de la valeur, en caractères.',
				en: '`${#v}` gives the length of the value, in characters.'
			}),
			mono: true
		}
	);
}

/** `${v%%-*}`: cut at the FIRST separator, from the end. */
function genStrip(rng: Rng, l: Localizer): DrawnQuestion {
	const [head, a, b] = triple(rng);
	const value = `${head}-${a}-${b}`;
	return build(
		head,
		[`${head}-${a}`, `${a}-${b}`, value],
		{
			prompt: l({
				fr: `Avec \`v=${value}\`, que vaut \`\${v%%-*}\` ?`,
				en: `With \`v=${value}\`, what is \`\${v%%-*}\`?`
			}),
			why: l({
				fr: '`%%` retire le plus long suffixe correspondant au motif : tout à partir du premier `-`.',
				en: '`%%` strips the longest matching suffix: everything from the first `-`.'
			}),
			mono: true
		}
	);
}

/** `${v^^}`: upper case, without an external command. */
function genCase(rng: Rng, l: Localizer): DrawnQuestion {
	const word = pick(WORDS, rng);
	const upper = word.toUpperCase();
	const first = `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
	return build(
		upper,
		[word, first, '$v'],
		{
			prompt: l({
				fr: `Avec \`v=${word}\`, que vaut \`\${v^^}\` ?`,
				en: `With \`v=${word}\`, what is \`\${v^^}\`?`
			}),
			why: l({
				fr: '`^^` met en majuscules, `,,` en minuscules, sans passer par `tr`.',
				en: '`^^` upper-cases, `,,` lower-cases, without going through `tr`.'
			}),
			mono: true
		}
	);
}

/**
 * `[[ $a > $b ]]` compares strings when both sides look like numbers. Pick a
 * pair where the two orders disagree: 10..19 against 2..9.
 */
function genStringCompare(rng: Rng, l: Localizer): DrawnQuestion {
	const a = randInt(10, 19, rng);
	const b = randInt(2, 9, rng);
	return build(
		`[[ $a -gt $b ]]`,
		[`[[ $a > $b ]]`, `[[ $a -lt $b ]]`, `(( a < b ))`],
		{
			prompt: l({
				fr: `Avec \`a=${a}\` et \`b=${b}\`, quelle expression est vraie ?`,
				en: `With \`a=${a}\` and \`b=${b}\`, which expression is true?`
			}),
			why: l({
				fr: '`>` compare des chaînes dans `[[ ]]` : « 10 » vient avant « 9 ». Pour comparer des nombres, `-gt` ou `(( ))`.',
				en: '`>` compares strings inside `[[ ]]`: "10" sorts before "9". To compare numbers, use `-gt` or `(( ))`.'
			}),
			mono: true
		}
	);
}

/** `cut -d -f`: the field asked for, not the separator. */
function genCut(rng: Rng, l: Localizer): DrawnQuestion {
	const [head, a, b] = triple(rng);
	return build(
		b,
		[a, head, `${head}:${a}:${b}`],
		{
			prompt: l({
				fr: `Que vaut \`printf '%s\\n' "${head}:${a}:${b}" | cut -d: -f3\` ?`,
				en: `What is \`printf '%s\\n' "${head}:${a}:${b}" | cut -d: -f3\`?`
			}),
			why: l({
				fr: '`-d` donne le séparateur, `-f` le numéro de champ, en partant de 1.',
				en: '`-d` is the separator, `-f` the field number, starting at 1.'
			}),
			mono: true
		}
	);
}

/** Name a drawing with the level it writes at, so the level filter still works. */
const at = (level: Level, draw: Generator): LeveledGenerator => ({ level, draw });

export const generators: Record<string, LeveledGenerator[]> = {
	bases: [],
	variables: [at('facile', genLength), at('moyen', genStrip), at('facile', genCase)],
	tests: [at('moyen', genStringCompare)],
	pipes: [],
	erreurs: [],
	boucles: [],
	texte: [at('facile', genCut)],
	fichiers: [],
	fonctions: [at('facile', genCase), at('moyen', genStrip)],
	pieges: [at('moyen', genStringCompare)]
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
