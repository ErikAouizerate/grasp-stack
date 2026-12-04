/**
 * Value-randomised question variants, one pool per theme.
 *
 * The pools stay deliberately small: a Django question worth asking is about an
 * order, a count or a laziness, and none of that is worth randomising. What can
 * vary without moving the trap is what a `QuerySet` prints once evaluated, and
 * which lookup a `filter` needs.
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
 * What `repr()` prints for the values a `QuerySet` hands back. The trap is the
 * type on the left of the value, not the value: `Decimal('8.90')`, not `8.9`.
 */
const VALUES: { source: string; repr: string; wrongs: string[] }[] = [
	{
		source: 'Book.objects.get(pk=1).pages',
		repr: '224',
		wrongs: ['224.0', "'224'", 'Decimal(224)']
	},
	{
		source: 'Book.objects.get(pk=1).price',
		repr: "Decimal('9.50')",
		wrongs: ["'9.50'", '9.5', "Decimal('9.5')"]
	},
	{
		source: 'Book.objects.get(pk=1).published_on',
		repr: 'datetime.date(1972, 11, 1)',
		wrongs: ["'1972-11-01'", 'datetime.datetime(1972, 11, 1, 0, 0)', 'date(1972, 11, 1)']
	},
	{
		source: 'Book.objects.get(pk=1).in_print',
		repr: 'True',
		wrongs: ['1', 'true', "'True'"]
	},
	{
		source: 'Book.objects.count()',
		repr: '6',
		wrongs: ['6 items', "'6'", 'QuerySet']
	}
];

function genRepr(rng: Rng, l: Localizer): DrawnQuestion {
	const value = pick(VALUES, rng);
	return build(value.repr, value.wrongs, {
		prompt: l({
			fr: `Que vaut exactement \`repr(${value.source})\` ?`,
			en: `What is exactly \`repr(${value.source})\`?`
		}),
		why: l({
			fr: 'L’ORM rend le type du champ, pas une chaîne : `Decimal`, `date` et `bool` s’impriment avec leur classe.',
			en: 'The ORM returns the field’s type, not a string: `Decimal`, `date` and `bool` print with their class.'
		}),
		mono: true
	});
}

/** What a `filter` needs to express each intent: the lookup, and three decoys. */
const LOOKUPS: { intent: { fr: string; en: string }; lookup: string; wrongs: string[] }[] = [
	{
		intent: {
			fr: 'un titre qui contient « nuit », casse comprise',
			en: 'a title containing “nuit”, case included'
		},
		lookup: 'title__contains="nuit"',
		wrongs: ['title__exact="nuit"', 'title__startswith="nuit"', 'title="nuit"']
	},
	{
		intent: {
			fr: 'un auteur dont `birth_year` est vide',
			en: 'an author whose `birth_year` is empty'
		},
		lookup: 'birth_year__isnull=True',
		wrongs: ['birth_year=None', 'birth_year=""', 'birth_year__exact=None']
	},
	{
		intent: { fr: 'un prix strictement supérieur à 9', en: 'a price strictly above 9' },
		lookup: 'price__gt=9',
		wrongs: ['price__gte=9', 'price__lt=9', 'price__gte=10']
	},
	{
		intent: { fr: 'un titre hors d’un ensemble connu', en: 'a title outside a known set' },
		lookup: 'title__in=["a", "b"]',
		wrongs: ['title__isnull=False', 'title__in="a, b"', 'title__contains=["a", "b"]']
	}
];

function genLookup(rng: Rng, l: Localizer): DrawnQuestion {
	const entry = pick(LOOKUPS, rng);
	return build(entry.lookup, entry.wrongs, {
		prompt: l({
			fr: `Quel filtre écarte ${entry.intent.fr} ?`,
			en: `Which filter keeps ${entry.intent.en}?`
		}),
		why: l({
			fr: 'Un lookup est un suffixe du nom de champ : sans `__`, la valeur est comparée telle quelle.',
			en: 'A lookup is a suffix on the field name: without `__`, the value is compared as it is.'
		}),
		mono: true
	});
}

const generators: Record<string, LeveledGenerator[]> = {
	models: [at('moyen', genRepr)],
	migrations: [],
	queryset: [],
	lookups: [at('facile', genLookup)],
	relations: [],
	writes: [],
	views: [],
	forms: [],
	settings: [],
	api: []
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
