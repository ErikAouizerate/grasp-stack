/**
 * Value-randomised question variants, one pool per theme.
 *
 * The pools stay deliberately small and the arithmetic is the point: React's
 * rules decide the number, so a generator can compute it without running React.
 * A draw randomises the starting value, the number of renders or the dependency
 * array; the trap is the same every time.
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
	correct: number,
	candidates: number[],
	extra: Pick<GeneratedQuestion, 'prompt' | 'why' | 'mono' | 'code' | 'tags'>
): DrawnQuestion {
	const options = [String(correct)];
	for (const value of candidates.map(String)) {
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
 * Batching: the same setter called `k` times in one handler. A direct value
 * reads the render's snapshot, so it lands once; an updater queues, so it lands
 * `k` times.
 */
function genBatch(rng: Rng, l: Localizer): DrawnQuestion {
	const start = randInt(0, 5, rng);
	const times = randInt(2, 4, rng);
	const updater = rng() < 0.5;
	const call = updater ? `setCount((n) => n + 1)` : `setCount(count + 1)`;
	const answer = updater ? start + times : start + 1;
	return build(answer, [start, start + times, start + 1, start + times + 1], {
		prompt: l({
			fr: `\`count\` vaut ${start}. Ce gestionnaire s’exécute une fois :\n\n\`\`\`js\n${Array.from({ length: times }, () => call).join('\n')}\n\`\`\`\n\nQue vaut \`count\` au rendu suivant ?`,
			en: `\`count\` is ${start}. This handler runs once:\n\n\`\`\`js\n${Array.from({ length: times }, () => call).join('\n')}\n\`\`\`\n\nWhat is \`count\` on the next render?`
		}),
		why: l({
			fr: updater
				? 'Chaque mise à jour est une fonction : React les applique dans l’ordre sur la valeur précédente, donc les appels s’additionnent.'
				: 'Chaque mise à jour est une valeur : React les remplace, et la dernière écrase les précédentes avec la même valeur calculée.',
			en: updater
				? 'Each update is a function: React applies them in order on the previous value, so the calls add up.'
				: 'Each update is a value: React replaces them, and the last overwrites the previous ones with the same computed value.'
		}),
		mono: true
	});
}

/**
 * A lazy initialiser: `useState(compute)` stores the function as an initialiser,
 * `useState(compute())` calls it on every render and throws the result away.
 */
function genLazy(rng: Rng, l: Localizer): DrawnQuestion {
	const renders = randInt(2, 6, rng);
	const lazy = rng() < 0.5;
	const state = lazy ? 'useState(compute)' : 'useState(compute())';
	const answer = lazy ? 1 : renders + 1;
	return build(answer, [1, renders + 1, renders, renders + 2], {
		prompt: l({
			fr: `Le composant ci-dessous est monté, puis re-rend ${renders} fois sans que son état change. Combien de fois \`compute\` est-elle appelée ?\n\n\`\`\`js\nconst [value, setValue] = ${state};\n\`\`\``,
			en: `The component below mounts, then re-renders ${renders} times without its state changing. How many times is \`compute\` called?\n\n\`\`\`js\nconst [value, setValue] = ${state};\n\`\`\``
		}),
		why: l({
			fr: lazy
				? 'Un argument de `useState` qui est une fonction est un initialiseur : React l’appelle une fois, au montage, et ne la rappelle jamais.'
				: '`compute()` est évaluée à chaque rendu, avant `useState` : le résultat est ignoré dès le deuxième rendu, mais l’appel a eu lieu.',
			en: lazy
				? 'A function argument to `useState` is an initialiser: React calls it once, on mount, and never again.'
				: '`compute()` is evaluated on every render, before `useState`: the result is ignored from the second render on, but the call happened.'
		}),
		mono: true
	});
}

/**
 * `useMemo` keeps a value until a dependency changes, and `Object.is` decides
 * that: a fresh object literal is never the same, so the memo recomputes.
 */
function genMemo(rng: Rng, l: Localizer): DrawnQuestion {
	const renders = randInt(2, 5, rng);
	const kind = pick(['primitive', 'object', 'empty', 'changed'] as const, rng);
	const deps =
		kind === 'primitive'
			? '[id]'
			: kind === 'object'
				? '[{ id }]'
				: kind === 'empty'
					? '[]'
					: '[id]';
	const body =
		kind === 'changed' ? `useMemo(() => build(), [id])` : `useMemo(() => build(), ${deps})`;
	const recomputes = kind === 'primitive' || kind === 'empty' ? 1 : renders + 1;
	const situation = l({
		fr:
			kind === 'primitive'
				? '`id` garde la même valeur'
				: kind === 'object'
					? '`id` garde la même valeur, mais le tableau est un objet littéral'
					: kind === 'empty'
						? 'aucune dépendance'
						: '`id` change à chaque rendu',
		en:
			kind === 'primitive'
				? '`id` keeps the same value'
				: kind === 'object'
					? '`id` keeps the same value, but the array is a fresh object literal'
					: kind === 'empty'
						? 'no dependency'
						: '`id` changes on every render'
	});
	return build(recomputes, [renders + 1, 1, renders, 0], {
		prompt: l({
			fr: `Le composant est monté, puis re-rend ${renders} fois. ${situation}. Combien de fois \`build\` est-elle appelée ?\n\n\`\`\`js\nconst value = ${body};\n\`\`\``,
			en: `The component mounts, then re-renders ${renders} times. ${situation}. How many times is \`build\` called?\n\n\`\`\`js\nconst value = ${body};\n\`\`\``
		}),
		why: l({
			fr: '`useMemo` compare les dépendances avec `Object.is` : une valeur primitive inchangée ou un tableau vide garde le résultat, un objet littéral recréé à chaque rendu le jette.',
			en: '`useMemo` compares dependencies with `Object.is`: an unchanged primitive or an empty array keeps the result, an object literal recreated on every render throws it away.'
		}),
		mono: true
	});
}

/**
 * Effect runs: no dependency array means every render, `[]` means mount, and a
 * dependency that changes re-runs the effect.
 */
function genEffect(rng: Rng, l: Localizer): DrawnQuestion {
	const renders = randInt(4, 7, rng);
	const changes = randInt(2, renders - 1, rng);
	const kind = pick(['every', 'mount', 'changed', 'stable'] as const, rng);
	const runs =
		kind === 'every' ? renders + 1 : kind === 'mount' || kind === 'stable' ? 1 : changes + 1;
	const deps = kind === 'every' ? '' : kind === 'mount' ? ', []' : ', [id]';
	const situation = l({
		fr:
			kind === 'every'
				? 'aucun tableau de dépendances'
				: kind === 'mount'
					? 'un tableau de dépendances vide `[]`'
					: kind === 'changed'
						? `\`id\` change ${changes} fois`
						: '`id` ne change jamais',
		en:
			kind === 'every'
				? 'no dependency array'
				: kind === 'mount'
					? 'an empty dependency array `[]`'
					: kind === 'changed'
						? `\`id\` changes ${changes} times`
						: '`id` never changes'
	});
	return build(runs, [renders + 1, changes + 1, 1, renders, renders + 2, changes], {
		prompt: l({
			fr: `Le composant est monté, puis re-rend ${renders} fois : ${situation}. Combien de fois l’effet s’exécute-t-il ?\n\n\`\`\`js\nuseEffect(() => { track(); }${deps});\n\`\`\``,
			en: `The component mounts, then re-renders ${renders} times: ${situation}. How many times does the effect run?\n\n\`\`\`js\nuseEffect(() => { track(); }${deps});\n\`\`\``
		}),
		why: l({
			fr: 'Un effet sans tableau s’exécute après chaque rendu, `[]` seulement au montage, et une dépendance ne le relance que quand `Object.is` la voit changer.',
			en: 'An effect with no array runs after every render, `[]` only on mount, and a dependency re-runs it only when `Object.is` sees it change.'
		}),
		mono: true
	});
}

const generators: Record<string, LeveledGenerator[]> = {
	rendering: [],
	hooks: [at('moyen', genLazy)],
	effects: [at('moyen', genEffect)],
	state: [at('moyen', genBatch)],
	lists: [],
	context: [],
	memo: [at('difficile', genMemo)],
	refs: [],
	concurrency: [],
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
