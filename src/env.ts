import { defineEnvVars } from '@sveltejs/kit/env';

/**
 * Environment variables this app reads, declared instead of guessed (SvelteKit
 * makes them available as typed modules once they are listed here).
 *
 * `PUBLIC_RUNTIME_BASE_URL` is where the interpreter assets live: the kernel,
 * the Alpine image and the packages are ~25 MB, so they are not part of the
 * build. `/runtime/` means "next to the site" — either deploy them alongside
 * (`npm run build:full`) or point this at a CDN. See `.env.example`.
 */
export const variables = defineEnvVars({
	PUBLIC_RUNTIME_BASE_URL: {
		public: true,
		static: true,
		/** Unset means the default sub-path, so a fresh checkout builds. */
		schema: (value) => value || '/runtime/'
	}
});
