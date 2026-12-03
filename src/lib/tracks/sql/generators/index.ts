/**
 * The QCM generators: questions built from a drawn value, so the bank never runs
 * out and the reader never memorises an option order.
 *
 * Each family writes at one level (`at(level, draw)`), computes the true answer
 * in JavaScript — never in prose — and offers three real mistakes as
 * distractors. A family that cannot always produce four distinct options throws
 * instead of padding: `pnpm run check` fuzzes all of them.
 */
import { defaultLocale } from '../../../i18n/index.ts';
import { pick, randInt, shuffled } from '../../../random.ts';
import type { GeneratedQuestion, Level, Localized, Rng } from '../../../types.ts';
import { localized } from '../localized.ts';

type Localizer = (value: Localized) => string;
type Generator = (rng: Rng, l: Localizer) => DrawnQuestion;
type LeveledGenerator = { level: Level; draw: Generator };
type DrawnQuestion = Omit<GeneratedQuestion, 'level' | 'theme'>;

/**
 * Build a 4-option question around a known correct value. The correct value is
 * always first: `shuffleOptions` remaps the index at session start.
 */
function build(
	correct: string | number,
	distractors: (string | number)[],
	extra: Pick<GeneratedQuestion, 'prompt' | 'why' | 'mono' | 'code' | 'tags'>
): DrawnQuestion {
	const options = [String(correct)];
	for (const value of distractors.map(String)) {
		if (!options.includes(value)) options.push(value);
	}
	if (options.length < 4) {
		throw new Error(
			`generated question has ${options.length} options, expected 4: ${options.join(' | ')}`
		);
	}
	return { options: options.slice(0, 4), answer: 0, ...extra };
}

const table = (rows: string[]) => rows.join(', ');

/**
 * `COUNT(a)` skips NULL, `COUNT(*)` does not: the first aggregate everyone gets
 * wrong on a column that is not filled.
 */
function genCountNull(rng: Rng, l: Localizer): DrawnQuestion {
	const rows = randInt(4, 8, rng);
	const nulls = randInt(1, rows - 1, rng);
	const values = shuffled(
		[
			...Array.from({ length: rows - nulls }, (_, index) => String(index + 1)),
			...Array.from({ length: nulls }, () => 'NULL')
		],
		rng
	);
	const counted = rows - nulls;
	return build(
		counted,
		[rows, nulls, 0, counted + 1, rows + 1],
		{
			prompt: l({
				fr: `\`t(a)\` contient \`${table(values)}\`. Que renvoie \`SELECT count(a) FROM t\` ?`,
				en: `\`t(a)\` holds \`${table(values)}\`. What does \`SELECT count(a) FROM t\` return?`
			}),
			why: l({
				fr: '`count(colonne)` ignore les NULL ; `count(*)` compte les lignes.',
				en: '`count(column)` skips NULL; `count(*)` counts rows.'
			}),
			mono: true
		}
	);
}

/**
 * Affinity decides comparisons, and a literal comparison is the case where no
 * affinity applies at all: `'1' = 1` is false, `'1' = '1'` is true.
 */
function genAffinity(rng: Rng, l: Localizer): DrawnQuestion {
	const n = pick(['1', '2', '7', '10'], rng);
	const shape = pick(['text-number', 'text-text', 'cast', 'number-number'], rng);
	const cases: Record<string, { sql: string; answer: string }> = {
		'text-number': { sql: `'${n}' = ${n}`, answer: '0' },
		'text-text': { sql: `'${n}' = '${n}'`, answer: '1' },
		cast: { sql: `CAST('${n}' AS INTEGER) = ${n}`, answer: '1' },
		'number-number': { sql: `${n} = ${n}.0`, answer: '1' }
	};
	const { sql, answer } = cases[shape];
	return build(
		answer,
		[answer === '1' ? '0' : '1', 'NULL', l({ fr: 'une erreur de type', en: 'a type error' })],
		{
			prompt: l({
				fr: `En SQLite, que renvoie \`SELECT ${sql};\` ?`,
				en: `In SQLite, what does \`SELECT ${sql};\` return?`
			}),
			why: l({
				fr: 'Sans affinité de colonne, un texte ne vaut jamais un nombre : la comparaison est fausse, pas NULL.',
				en: 'With no column affinity, text never equals a number: the comparison is false, not NULL.'
			}),
			mono: true
		}
	);
}

/** `/` on two integers truncates: SQLite has no float promotion like Python 3. */
function genIntDivision(rng: Rng, l: Localizer): DrawnQuestion {
	const real = rng() < 0.5;
	// `x.0 / 2` and `x.0 / 5` land on one decimal: the answer is exact, not a printout.
	const divisor = real ? pick([2, 5], rng) : randInt(2, 9, rng);
	let dividend = randInt(5, 40, rng);
	if (!real) while (dividend % divisor === 0) dividend += 1;
	const truncated = Math.trunc(dividend / divisor);
	const correct = real ? (dividend / divisor).toFixed(1) : String(truncated);
	return build(
		correct,
		[
			real ? truncated : (dividend / divisor).toFixed(1),
			Math.round(dividend / divisor),
			truncated + 1,
			truncated - 1
		],
		{
			prompt: l({
				fr: `Que renvoie \`SELECT ${dividend}${real ? '.0' : ''} / ${divisor};\` en SQLite ?`,
				en: `What does \`SELECT ${dividend}${real ? '.0' : ''} / ${divisor};\` return in SQLite?`
			}),
			why: l({
				fr: 'Deux entiers se divisent en entiers : le reste est perdu. `.0` force le calcul réel.',
				en: 'Two integers divide as integers: the remainder is dropped. `.0` forces real arithmetic.'
			}),
			mono: true
		}
	);
}

/**
 * A LEFT JOIN keeps every row of the left table, including the ones that match
 * nothing — and a `WHERE` on the right table silently turns it into an inner join.
 */
function genLeftJoin(rng: Rng, l: Localizer): DrawnQuestion {
	const clients = randInt(2, 5, rng);
	const matched = randInt(1, clients - 1, rng);
	const commandes = matched * randInt(1, 2, rng);
	const filter = rng() < 0.5;
	const correct = filter ? commandes : clients + commandes;
	return build(
		correct,
		[
			filter ? clients + commandes : commandes,
			clients,
			correct + 1,
			clients + matched,
			Math.max(0, correct - 1)
		],
		{
			prompt: l({
				fr: `${clients} clients, dont ${matched} avec au moins une commande (${commandes} commandes au total). Combien de lignes renvoie \`SELECT c.id, o.id FROM clients c LEFT JOIN commandes o ON o.client = c.id${filter ? ' WHERE o.id IS NOT NULL' : ''}\` ?`,
				en: `${clients} customers, ${matched} of them with at least one order (${commandes} orders in total). How many rows does \`SELECT c.id, o.id FROM clients c LEFT JOIN commandes o ON o.client = c.id${filter ? ' WHERE o.id IS NOT NULL' : ''}\` return?`
			}),
			why: filter
				? l({
						fr: 'Un `WHERE` sur la table de droite élimine les lignes sans correspondance : la jointure externe devient interne.',
						en: 'A `WHERE` on the right-hand table drops the unmatched rows: the outer join becomes inner.'
					})
				: l({
						fr: '`LEFT JOIN` garde les lignes sans correspondance, avec `NULL` à droite.',
						en: '`LEFT JOIN` keeps unmatched rows, with `NULL` on the right.'
					}),
			mono: true
		}
	);
}

/** Name a drawing with the level it writes at, so the level filter still works. */
const at = (level: Level, draw: Generator): LeveledGenerator => ({ level, draw });

export const generators: Record<string, LeveledGenerator[]> = {
	bases: [at('moyen', genAffinity)],
	agregats: [at('facile', genCountNull), at('moyen', genIntDivision)],
	jointures: [at('moyen', genLeftJoin)],
	pieges: [at('moyen', genAffinity)]
};

/**
 * Draw `count` generated questions for a theme (none when the theme has no
 * generator), with the prose resolved for `lang`: the generators build their text
 * at draw time, so they receive a localizer rather than a locale.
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
