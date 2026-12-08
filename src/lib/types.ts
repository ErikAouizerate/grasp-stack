/**
 * The data contract of a track: what a theme, a question and a drill are, in
 * their two forms.
 *
 * A `*Seed` is what the content modules export: the prose is bilingual, because
 * one file holds both locales. The flat form (`Question`, `Drill`, `Theme`) is
 * what the pages consume: `localized()` has already resolved the prose for the
 * locale of the page being rendered.
 *
 * This is the contract described in README.md, checked instead of prose.
 */

import type { TrackRuntime } from './runtime/types.ts';

/** The two locales, as declared in `project.inlang/settings.json`. */
export type Locale = 'fr' | 'en';

export type Level = 'facile' | 'moyen' | 'difficile';

/**
 * A value written once: prose carries both locales (`{ fr, en }`), while code
 * and anything both languages read the same way stays a plain string (`'42'`).
 */
export type Localized = string | Record<Locale, string>;

/**
 * One drill example: the case's setup and the output it must produce.
 * `['is_even(4)', 'True']` in Python (an expression to evaluate);
 * `['INSERT INTO t VALUES (3);', '1|2']` in SQL (the row that changes the data).
 */
export type Example = [string, string];

export type ThemeSeed = {
	slug: string;
	title: Record<Locale, string>;
	blurb: Record<Locale, string>;
};

export type Theme = {
	slug: string;
	title: string;
	blurb: string;
};

export type QuestionSeed = {
	level: Level;
	prompt: Localized;
	options: Localized[];
	/** Index of the correct option, identical in both locales. */
	answer: number;
	why: Localized;
	mono?: boolean;
	code?: string;
	tags?: string[];
};

export type Question = {
	level: Level;
	prompt: string;
	options: string[];
	answer: number;
	why: string;
	mono?: boolean;
	code?: string;
	tags?: string[];
	/** `<theme>-<n>`, assigned when the bank is resolved. */
	id: string;
	theme: string;
	/** Set on the value-randomised variants of the QCM. */
	generated?: boolean;
};

/** A value-randomised variant: same shape as a question, without a bank id. */
export type GeneratedQuestion = Omit<Question, 'id'> & { id?: string };

export type DrillSeed = {
	level: Level;
	title: Localized;
	/** First line shown as context; empty for a full declaration. */
	signature: string;
	prompt: Localized;
	examples: Example[];
	/**
	 * Code the answer needs and never shows: the imports and the values it reads
	 * (`import numpy as np`, a `df` built for the drill). Written once, prepended
	 * to the reference source and shown above the answer.
	 */
	setup?: string[];
	/** The reference answer: the body when a signature is given. */
	solution: string;
	/** Progressive nudges, in order: the strategy, then the tool. */
	hints: Localized[];
	why: Localized;
	/**
	 * Labels the drills page filters on: `'new'` gathers what a track has just
	 * gained behind its own chip. Code, not prose: one label serves both locales.
	 */
	tags?: string[];
};

export type Drill = {
	level: Level;
	title: string;
	signature: string;
	prompt: string;
	examples: Example[];
	setup: string[];
	solution: string;
	hints: string[];
	why: string;
	id: string;
	theme: string;
	tags?: string[];
};

/**
 * What the drill helpers need: the code side of a drill, never the prose. Both
 * a `DrillSeed` and a resolved `Drill` satisfy it.
 */
export type DrillCode = Pick<DrillSeed, 'signature' | 'solution' | 'setup'>;

/** Seeded random source, as returned by `makeRng`. */
export type Rng = () => number;

/** A segment of prose, flagged when it is code and renders as `<code>`. */
export type InlineSegment = { code: boolean; text: string };

/**
 * The track object the pages consume: the contract `buildTrack(lang)` must
 * return, and the table README.md documents under "Add a language".
 */
export type Track = {
	slug: string;
	label: string;
	/** Language-neutral: a name, not prose. */
	tagline: string;
	/**
	 * The highlight.js grammar the sandbox editor loads for this track (`bash`,
	 * `python`, …). A track that has no grammar still gets a plain editor.
	 */
	editorLanguage: string;
	/**
	 * What the sandbox editor holds before the user picks a drill. It is code, so
	 * it lives with the track, not in the page: `src/routes/` names no language.
	 */
	sandboxStarter: string;
	/**
	 * The interpreter the sandbox boots: a lazy loader plus the label the UI
	 * shows. It sits behind `load()` so its code and its assets stay out of the
	 * initial bundle and out of the build (see `lib/runtime/base.ts`).
	 */
	runtime: TrackRuntime;
	lang: Locale;
	blurb: string;
	themes: Theme[];
	themeMap: Record<string, Theme>;
	themeLabel: (slug: string) => string;
	questions: Question[];
	byTheme: Record<string, Question[]>;
	levelRank: Record<Level, number>;
	generateQuestions: (theme: string, count: number, rng: Rng) => GeneratedQuestion[];
	shuffleOptions: <Q extends GeneratedQuestion>(question: Q, rng: Rng) => Q;
	drills: Drill[];
	drillsByTheme: Record<string, Drill[]>;
	/**
	 * Spaces one nesting level adds in the track's answers: what the drill editor
	 * inserts after a line that opens a block, and what `drillSource` adds around
	 * the body. `0` for a track whose answers are one statement (SQL).
	 */
	drillIndent: number;
	drillSource: (drill: DrillCode) => string;
	drillStarter: (drill: DrillCode) => string;
};
