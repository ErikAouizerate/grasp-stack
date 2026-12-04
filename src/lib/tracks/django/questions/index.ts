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
import * as api from './api.ts';
import * as forms from './forms.ts';
import * as lookups from './lookups.ts';
import * as migrations from './migrations.ts';
import * as models from './models.ts';
import * as queryset from './queryset.ts';
import * as relations from './relations.ts';
import * as settings from './settings.ts';
import * as views from './views.ts';
import * as writes from './writes.ts';

const banks: Record<string, { questions: QuestionSeed[] }> = {
	models,
	migrations,
	queryset,
	lookups,
	relations,
	writes,
	views,
	forms,
	settings,
	api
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
