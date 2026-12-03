import '../app.css';

/** @type {import('@sveltejs/kit').LayoutProps} */
export const prerender = true;

// Directory-index output: works on every static host without rewrite rules.
export const trailingSlash = 'always';
