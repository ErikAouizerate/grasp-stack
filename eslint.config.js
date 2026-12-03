import js from '@eslint/js';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Lint the source, and — the reason this file exists — keep Tailwind classes
 * canonical: `max-w-[44rem]` is reported as `max-w-176` and fixed with
 * `npm run lint:fix`, the same diagnostic the Tailwind editor extension shows.
 *
 * `entryPoint` is what lets the plugin compile the real class list (the `@theme`
 * tokens of `src/app.css`), so a canonical form is only suggested when the
 * compiled utility exists.
 */
const tailwindEntryPoint = { entryPoint: 'src/app.css' };

const betterTailwindcssConfig = {
	plugins: { 'better-tailwindcss': betterTailwindcss },
	// `enforce-consistent-line-wrapping` is left out on purpose: these files wrap
	// class strings where it reads best, and the rule rewrites half the markup
	// for no gain. Every other recommended rule stays on.
	rules: Object.fromEntries(
		Object.entries(betterTailwindcss.configs['recommended-warn'].rules)
			.filter(([rule]) => rule !== 'better-tailwindcss/enforce-consistent-line-wrapping')
			.map(([rule]) => [rule, ['warn', tailwindEntryPoint]])
	)
};

export default [
	{
		ignores: [
			'build/',
			'.svelte-kit/',
			'node_modules/',
			'runtime/',
			'static/',
			'src/lib/paraglide/',
			'project.inlang/'
		]
	},
	js.configs.recommended,
	...tseslint.configs.recommended,
	...svelte.configs.recommended,
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node }
		}
	},
	{
		// The Svelte parser needs the TypeScript parser underneath it to read
		// `<script lang="ts">` and `.svelte.ts` modules.
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: { parser: tseslint.parser }
		}
	},
	{
		files: ['**/*.svelte', '**/*.ts', '**/*.js', '**/*.mjs'],
		...betterTailwindcssConfig
	},
	{
		/**
		 * Every internal link goes through `resolve()` or `localeHref()` before it
		 * reaches the markup, so the rule can only produce false positives here
		 * (it inspects the `href` expression, not where the value came from).
		 */
		files: ['src/**/*.svelte'],
		rules: { 'svelte/no-navigation-without-resolve': 'off' }
	},
	{
		// Content modules are data: long lines of prose, one entry per line.
		files: ['src/lib/tracks/*/questions/*.ts', 'src/lib/tracks/*/drills/*.ts'],
		rules: { 'max-len': 'off' }
	}
];
