/**
 * The home page's catalogue: which group a technology belongs to, and which
 * ones are announced but not shipped yet.
 *
 * The grouping lives here rather than in each track folder: it is a
 * presentation decision, and one table beats a `kind` field added to nine track
 * objects. `scripts/check-data.ts` fails when a shipped track is unclassified,
 * when a planned slug already ships, or when a planned row is incomplete.
 */
import type { Locale } from '../types.ts';

export type TrackKind = 'language' | 'platform' | 'framework' | 'orm';

/** The order the home page renders the groups in. */
export const trackKinds: TrackKind[] = ['language', 'platform', 'framework', 'orm'];

/** Every shipped track, once. A slug missing here fails `pnpm run check`. */
const shipped: Record<string, TrackKind> = {
	python: 'language',
	sql: 'language',
	bash: 'language',
	javascript: 'language',
	typescript: 'language',
	go: 'language',
	node: 'platform',
	express: 'framework',
	react: 'framework',
	django: 'framework'
};

/**
 * An announced track: no page, no content, one card that says so. It carries
 * the prose the home page shows, so the page never invents a label.
 */
export type PlannedTrack = {
	slug: string;
	label: string;
	kind: TrackKind;
	blurb: Record<Locale, string>;
};

export const plannedTracks: PlannedTrack[] = [
	{
		slug: 'nestjs',
		label: 'NestJS',
		kind: 'framework',
		blurb: {
			fr: 'Modules, injection de dépendances, guards et interceptors : le cadre qui cache beaucoup de mécanismes.',
			en: 'Modules, dependency injection, guards and interceptors: the framework that hides a lot of mechanics.'
		}
	},
	{
		slug: 'fastapi',
		label: 'FastAPI',
		kind: 'framework',
		blurb: {
			fr: 'Async, dépendances et validation pydantic : tout ce que le framework fait avant ta fonction.',
			en: 'Async, dependencies and pydantic validation: everything the framework does before your function runs.'
		}
	},
	{
		slug: 'vue',
		label: 'Vue',
		kind: 'framework',
		blurb: {
			fr: 'Réactivité, ref contre reactive, computed et watchers : ce qui déclenche un rendu.',
			en: 'Reactivity, ref versus reactive, computed and watchers: what triggers a render.'
		}
	},
	{
		slug: 'svelte',
		label: 'Svelte',
		kind: 'framework',
		blurb: {
			fr: 'Runes, réactivité et cycle de vie d’un composant qui est compilé, pas interprété.',
			en: 'Runes, reactivity and the lifecycle of a component that is compiled, not interpreted.'
		}
	},
	{
		slug: 'sveltekit',
		label: 'SvelteKit',
		kind: 'framework',
		blurb: {
			fr: 'Load functions, form actions et la frontière entre le serveur et le navigateur.',
			en: 'Load functions, form actions and the boundary between server and browser.'
		}
	},
	{
		slug: 'astro',
		label: 'Astro',
		kind: 'framework',
		blurb: {
			fr: 'Islands, hydratation et tout ce qui ne s’exécute jamais dans le navigateur.',
			en: 'Islands, hydration and everything that never runs in the browser.'
		}
	},
	{
		slug: 'drizzle',
		label: 'Drizzle',
		kind: 'orm',
		blurb: {
			fr: 'Le schéma en TypeScript, le SQL généré et ce qu’il laisse filtrer.',
			en: 'The schema in TypeScript, the SQL it generates and what it lets through.'
		}
	},
	{
		slug: 'typeorm',
		label: 'TypeORM',
		kind: 'orm',
		blurb: {
			fr: 'Entités, relations et migrations : ce que synchronize décide à ta place.',
			en: 'Entities, relations and migrations: what synchronize decides for you.'
		}
	},
	{
		slug: 'sqlalchemy',
		label: 'SQLAlchemy',
		kind: 'orm',
		blurb: {
			fr: 'select() contre Query, session, identity map et les pièges du lazy loading.',
			en: 'select() versus Query, session, identity map and the traps of lazy loading.'
		}
	}
];

/** The group of a shipped track, or `undefined` when it was never classified. */
export const kindOf = (slug: string): TrackKind | undefined => shipped[slug];
