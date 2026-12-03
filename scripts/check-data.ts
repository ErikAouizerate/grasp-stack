/**
 * Data sanity check, run with `npm run check`.
 *
 * Catches the mistakes that break the UI silently: wrong answer index,
 * duplicate options, empty token list, decoy equal to the solution, a question
 * generator that draws a malformed question, and a message key missing from one
 * of the two Paraglide catalogues.
 *
 * The bilingual data cannot drift structurally: the code of a question or a
 * drill is written once and only the prose carries both locales. A copy-pasted
 * translation and a missing fiche are reported as warnings; `STRICT=1` makes
 * them fail too.
 */
import { existsSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { defaultLocale, locales } from '../src/lib/i18n/index.ts';
import { makeRng } from '../src/lib/random.ts';
import { getTrack, trackSlugs } from '../src/lib/tracks/index.ts';
import type { Track } from '../src/lib/types.ts';

const strict = process.env.STRICT === '1';
const errors: string[] = [];
const warnings: string[] = [];
const fail = (message: string) => errors.push(message);
const warn = (message: string) => warnings.push(message);

/** Structural comparison: two values must agree on everything that is code. */
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function checkTrack(track: Track, lang: string) {
	const {
		slug,
		themes,
		questions,
		drills,
		generateQuestions,
		shuffleOptions,
		drillSolution,
		normalizeCode,
		renderTokens
	} = track;
	const label = `${lang}/${slug}`;

	const seen = new Set<string>();
	for (const question of questions) {
		if (seen.has(question.id)) warn(`[${label}] question dupliquée : ${question.id}`);
		seen.add(question.id);
		if (!question.prompt) fail(`[${label}] ${question.id} : prompt vide`);
		if (!Array.isArray(question.options) || question.options.length !== 4) {
			fail(`[${label}] ${question.id} : ${question.options?.length} options (attendu 4)`);
			continue;
		}
		if (new Set(question.options).size !== question.options.length) {
			fail(`[${label}] ${question.id} : options dupliquées`);
		}
		if (
			!Number.isInteger(question.answer) ||
			question.answer < 0 ||
			question.answer >= question.options.length
		) {
			fail(`[${label}] ${question.id} : answer hors bornes`);
		}
		if (!question.why) fail(`[${label}] ${question.id} : explication vide`);
	}

	for (const drill of drills) {
		const id = `${label}/${drill.id}`;
		if (!drill.answer?.length) fail(`${id} : liste de jetons vide`);
		if (!drill.decoys?.length) fail(`${id} : aucun leurre`);
		if (drill.answer?.some((token) => !token || typeof token !== 'string')) {
			fail(`${id} : jeton vide`);
		}
		const solution = normalizeCode(drillSolution(drill));
		for (const decoy of drill.decoys ?? []) {
			if (!decoy) fail(`${id} : leurre vide`);
			if (normalizeCode(decoy) === solution)
				fail(`${id} : leurre identique à la solution (${decoy})`);
		}
		if (!drill.examples?.length) fail(`${id} : aucun exemple`);
		if (!drill.why) fail(`${id} : explication vide`);

		if (drill.solution) {
			// Exactly, not modulo whitespace: a drill's answer is executed, so the tokens
			// have to rebuild the reference script byte for byte. Losing the indentation
			// of a block turns a correct answer into a syntax error.
			const rendered = renderTokens(drill.answer);
			if (rendered !== drill.solution) {
				fail(`${id} : les jetons rendent « ${rendered} » au lieu de « ${drill.solution} »`);
			}
		}
	}

	const byTheme: Record<string, { q: number; d: number }> = Object.fromEntries(
		themes.map((theme) => [theme.slug, { q: 0, d: 0 }])
	);
	for (const question of questions) byTheme[question.theme].q += 1;
	for (const drill of drills) byTheme[drill.theme].d += 1;

	// Fuzz the generators: every draw must be a well-formed 4-option question.
	for (const theme of themes) {
		const rng = makeRng(12345);
		for (let round = 0; round < 300; round++) {
			let drawn;
			try {
				drawn = generateQuestions(theme.slug, 1, rng);
			} catch (error) {
				// A generator that cannot offer four distinct options throws, by
				// design: report it once per theme instead of aborting the check.
				fail(`[${label}] généré ${theme.slug} : ${(error as Error).message}`);
				break;
			}
			for (const generated of drawn) {
				const name = `[${label}] généré ${theme.slug}`;
				if (generated.options.length !== 4) fail(`${name} : ${generated.options.length} options`);
				if (new Set(generated.options).size !== 4) {
					fail(`${name} : options dupliquées (${generated.options.join(' | ')})`);
				}
				if (!generated.prompt) fail(`${name} : prompt vide`);
				const shuffled = shuffleOptions(generated, rng);
				if (shuffled.options[shuffled.answer] !== generated.options[generated.answer]) {
					fail(`${name} : mélange des options incohérent`);
				}
			}
		}
	}

	console.log(`\n${label}`);
	console.table(byTheme);
	console.log(`${questions.length} questions, ${drills.length} drills, ${themes.length} thèmes`);
}

/**
 * A fiche is a markdown file per locale: the only content that can still be
 * missing in a locale, hence the only warning.
 */
function checkFiches(source: Track, lang: string) {
	const label = `${source.slug} fr/${lang}`;
	for (const theme of source.themes) {
		const route = `${source.slug}/cheatsheet/${lang}/${theme.slug}.md`;
		if (!existsSync(new URL(`../src/lib/tracks/${route}`, import.meta.url))) {
			warn(`[${label}] fiche manquante : ${route}`);
		}
	}
}

/**
 * The prose is written once, next to both translations: nothing can drift
 * structurally any more. What a copy-paste can still do is leave the French
 * text in the `en` slot, so that is what we look for.
 */
function checkTranslations(source: Track, lang: string) {
	const other = getTrack(source.slug, lang);
	if (!other) return;
	const label = `${source.slug} fr/${lang}`;

	source.questions.forEach((question, index) => {
		const twin = other.questions[index];
		if (question.prompt === twin?.prompt && question.why === twin?.why) {
			warn(`[${label}] ${question.id} : question non traduite`);
		}
	});

	source.drills.forEach((drill, index) => {
		const twin = other.drills[index];
		// Titles like "Palindrome" are language-neutral: only flag when every
		// prose field is still the French one.
		if (drill.title === twin?.title && drill.prompt === twin?.prompt && drill.why === twin?.why) {
			warn(`[${label}] ${drill.id} : drill non traduit`);
		}
	});

	// A generator is prose too: same seed, same draws, different wording.
	// A generator that throws is already reported by `checkTrack`: skip it here.
	for (const theme of source.themes) {
		try {
			const draws = source.generateQuestions(theme.slug, 3, makeRng(2024));
			const twinDraws = other.generateQuestions(theme.slug, 3, makeRng(2024));
			if (draws.length && same(draws, twinDraws)) {
				warn(`[${label}] ${theme.slug} : générateurs non traduits`);
			}
		} catch {
			continue;
		}
	}
}

/**
 * Paraglide falls back to the base locale when a key is missing; this check is
 * what makes the fallback never happen: both message files must carry exactly
 * the same keys.
 */
const messageKeys = Object.fromEntries(
	locales.map((lang) => [
		lang,
		Object.keys(
			JSON.parse(readFileSync(new URL(`../messages/${lang}.json`, import.meta.url), 'utf8'))
		).filter((key) => !key.startsWith('$'))
	])
);
const [baseLocale, ...otherLocales] = locales;
for (const lang of otherLocales) {
	const missing = messageKeys[lang].filter((key) => !messageKeys[baseLocale].includes(key));
	const extra = messageKeys[baseLocale].filter((key) => !messageKeys[lang].includes(key));
	for (const key of missing) fail(`[i18n] clé absente de ${lang} : ${key}`);
	for (const key of extra) fail(`[i18n] clé absente de ${baseLocale} (${lang} seulement) : ${key}`);
}

for (const slug of trackSlugs) {
	for (const lang of locales) {
		const track = getTrack(slug, lang);
		if (!track) {
			fail(`[${lang}] piste inconnue : ${slug}`);
			continue;
		}
		checkTrack(track, lang);
		if (lang === defaultLocale) continue;
		// Fiches and translations are compared against the source locale.
		const source = getTrack(slug, defaultLocale);
		if (!source) continue;
		checkFiches(source, lang);
		checkTranslations(source, lang);
	}
}

if (warnings.length) {
	console.warn(`\n${warnings.length} traduction(s) à faire :`);
	for (const warning of warnings) console.warn(`  - ${warning}`);
	if (strict) errors.push(...warnings.map((warning) => `strict : ${warning}`));
}

if (errors.length) {
	console.error(`\n${errors.length} problème(s) :`);
	for (const error of errors) console.error(`  - ${error}`);
	process.exit(1);
}
console.log('\nDonnées OK.');
