/**
 * Compact question factory.
 *
 * A question is written once for both locales: `level`, `options`, `answer` and
 * the extra flags are code and cannot differ between locales; only the prose is
 * bilingual. An option is either a string shared by both locales (`'42'`) or a
 * `{ fr, en }` pair when the wording differs.
 *
 * The factory rejects a half-translated entry at import time, so a missing
 * translation fails the build instead of rendering `undefined`.
 */
import type { Level, Localized, QuestionSeed } from '../../../types.ts';
import { assertBilingual, assertLocalized } from '../localized.ts';

const label = (value: Localized) => (typeof value === 'string' ? value : value.fr);

/**
 * @param level          facile / moyen / difficile
 * @param prompt         question text (may contain `backticks`)
 * @param options        answer choices
 * @param answer         index of the correct option, identical in both locales
 * @param why            one-sentence explanation
 * @param extra          `mono` renders the options as code
 */
export function q(
	level: Level,
	prompt: Localized,
	options: Localized[],
	answer: number,
	why: Localized,
	extra: Pick<QuestionSeed, 'mono' | 'code' | 'tags'> = {}
): QuestionSeed {
	const where = `question "${label(prompt).slice(0, 40)}"`;
	assertBilingual(prompt, `${where} (prompt)`);
	assertBilingual(why, `${where} (why)`);
	options.forEach((option, index) => assertLocalized(option, `${where} (option ${index + 1})`));
	return { level, prompt, options, answer, why, ...extra };
}
