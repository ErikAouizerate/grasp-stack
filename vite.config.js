import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { defineConfig } from 'vite';

/**
 * Fully static build: `vite build` writes the site to `build/`.
 * SvelteKit emits relative URLs, so `build/` can be served from any path
 * (domain root, sub-directory, GitHub Pages project page) without config.
 */
export default defineConfig({
	plugins: [
		// Compiles `messages/{fr,en}.json` into typed message functions in
		// `src/lib/paraglide/` (git-ignored). Every page is prerendered, so the
		// locale is never guessed: it comes from the `[lang]` route parameter and
		// is passed explicitly to each message call.
		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			strategy: ['baseLocale'],
			outputStructure: 'message-modules',
			emitTsDeclarations: true
		}),
		tailwindcss(),
		sveltekit({
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: undefined,
				precompress: false,
				strict: true
			})
		})
	]
});
