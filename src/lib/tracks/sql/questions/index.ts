/**
 * The question bank: one module per theme, holding both locales.
 *
 * The theme list comes from `themes.ts`, and each module exports `questions`
 * with the prose written as `{ fr, en }` — so a translation can never drop a
 * question, reorder the options or move the answer index: the code is written
 * once, next to the prose it explains.
 */
import { getLocale } from '../../../i18n/index.ts';
import type { Level, Locale, Question, QuestionSeed } from '../../../types.ts';
import { localized } from '../localized.ts';
import { themeSlugs } from '../themes.ts';
import * as agregats from './agregats.ts';
import * as bases from './bases.ts';
import * as chainesDates from './chaines-dates.ts';
import * as fenetres from './fenetres.ts';
import * as jointures from './jointures.ts';
import * as modifications from './modifications.ts';
import * as pieges from './pieges.ts';
import * as schema from './schema.ts';
import * as sousRequetes from './sous-requetes.ts';
import * as tri from './tri.ts';

/**
 * The theme modules. One import and one entry per theme, in `themeSlugs` order:
 * the slug is the key, the file name and the cheatsheet name, all the same
 * string.
 */
const banks: Record<string, { questions: QuestionSeed[] }> = {
	bases,
	tri,
	agregats,
	jointures,
	'sous-requetes': sousRequetes,
	modifications,
	schema,
	'chaines-dates': chainesDates,
	fenetres,
	pieges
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
