/**
 * The question bank: one module per theme, holding both locales.
 *
 * The theme list comes from `themes.js`, and each module exports `questions`
 * with the prose written as `{ fr, en }` — so a translation can never drop a
 * question, reorder the options or move the answer index: the code is written
 * once, next to the prose it explains.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Level, Locale, Question, QuestionSeed } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as bases from './bases.ts';
import * as chaines from './chaines.ts';
import * as classes from './classes.ts';
import * as collections from './collections.ts';
import * as dictsSets from './dicts-sets.ts';
import * as fichiers from './fichiers.ts';
import * as fonctions from './fonctions.ts';
import * as iteration from './iteration.ts';
import * as listes from './listes.ts';
import * as metier from './metier.ts';
import * as numpy from './numpy.ts';
import * as pandas from './pandas.ts';
import * as pieges from './pieges.ts';
import * as stdlib from './stdlib.ts';

const banks: Record<string, { questions: QuestionSeed[] }> = {
	bases,
	chaines,
	listes,
	'dicts-sets': dictsSets,
	collections,
	iteration,
	fonctions,
	classes,
	fichiers,
	stdlib,
	numpy,
	pandas,
	pieges,
	metier
};

/** One question, with its prose resolved for `locale`, and `theme`/`id` attached. */
const resolve = (
	slug: string,
	question: QuestionSeed,
	index: number,
	locale: Locale
): Question => ({
	...question,
	prompt: localized(question.prompt, locale),
	options: question.options.map((option) => localized(option, locale)),
	why: localized(question.why, locale),
	theme: slug,
	id: `${slug}-${index + 1}`
});

/** All curated questions for one locale. */
export function questionsFor(lang: unknown): Question[] {
	const locale = getLocale(lang);
	return themeSlugs.flatMap((slug) =>
		(banks[slug]?.questions ?? []).map((question, index) => resolve(slug, question, index, locale))
	);
}

export function byThemeFor(lang: unknown): Record<string, Question[]> {
	const questions = questionsFor(lang);
	return Object.fromEntries(
		themeSlugs.map((slug) => [slug, questions.filter((item) => item.theme === slug)])
	);
}

export const levelRank: Record<Level, number> = { facile: 1, moyen: 2, difficile: 3 };
