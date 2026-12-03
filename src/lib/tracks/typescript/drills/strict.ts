import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Longueur sûre', en: 'Safe length' },
		signature: 'function lengthOf(value: string | null): number {',
		prompt: {
			fr: 'Rends la longueur du texte, ou 0 quand il n’y a pas de texte.',
			en: 'Return the text’s length, or 0 when there is no text.'
		},
		examples: [
			['lengthOf("abc")', '3'],
			['lengthOf(null)', '0']
		],
		solution: 'return value?.length ?? 0;',
		hints: [
			{
				fr: 'Le type dit que la valeur peut manquer : le corps doit traiter ce cas.',
				en: 'The type says the value may be missing: the body has to handle that case.'
			},
			{
				fr: '`?.` saute l’accès, `??` fournit le repli.',
				en: '`?.` skips the access, `??` provides the fallback.'
			}
		],
		why: {
			fr: '`??` et non `||` : une chaîne vide a une longueur de 0, qui est une vraie réponse.',
			en: '`??` and not `||`: an empty string has length 0, which is a real answer.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Chaîne d’accès', en: 'Access chain' },
		signature: 'function cityOf(user?: { address?: { city?: string } }): string {',
		prompt: {
			fr: "Rends la ville, ou `'unknown'` si un maillon de la chaîne manque.",
			en: "Return the city, or `'unknown'` when a link in the chain is missing."
		},
		examples: [
			['cityOf({ address: { city: "Lyon" } })', '"Lyon"'],
			['cityOf(undefined)', '"unknown"']
		],
		solution: "return user?.address?.city ?? 'unknown';",
		hints: [
			{
				fr: 'Chaque niveau peut manquer, et un seul test ne suffit pas.',
				en: 'Every level may be missing, and one test is not enough.'
			},
			{
				fr: '`?.` se chaîne de niveau en niveau, puis `??` donne le repli.',
				en: '`?.` chains level by level, then `??` gives the fallback.'
			}
		],
		why: {
			fr: 'Un seul `?.` en tête aurait suffi ici, mais la chaîne complète protège chaque maillon.',
			en: 'A single leading `?.` would have been enough here, but the full chain protects every link.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Zéro reste zéro', en: 'Zero stays zero' },
		signature: 'function attempts(config: { retries?: number }): number {',
		prompt: {
			fr: 'Rends le nombre de tentatives ; sans valeur fournie, trois.',
			en: 'Return the number of attempts; with no value provided, three.'
		},
		examples: [
			['attempts({ retries: 0 })', '0'],
			['attempts({})', '3']
		],
		solution: 'return config.retries ?? 3;',
		hints: [
			{
				fr: 'Zéro est une valeur légitime : le repli ne doit viser que l’absence.',
				en: 'Zero is a legitimate value: the fallback must target absence only.'
			},
			{
				fr: '`??` distingue l’absence du faux, contrairement à `||`.',
				en: '`??` tells absence from falsiness, unlike `||`.'
			}
		],
		why: {
			fr: 'Avec `||`, `retries: 0` serait remplacé par 3 : c’est le bug que `??` existe pour éviter.',
			en: 'With `||`, `retries: 0` would be replaced by 3: the bug `??` exists to avoid.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Accès indexé', en: 'Indexed access' },
		signature: 'function at(xs: number[], index: number): number | undefined {',
		prompt: {
			fr: 'Rends l’élément à cet indice, sans supposer qu’il existe.',
			en: 'Return the item at that index, without assuming it exists.'
		},
		examples: [
			['at([1, 2], 1)', '2'],
			['at([1, 2], 5)', 'undefined']
		],
		solution: 'return xs[index];',
		hints: [
			{
				fr: 'L’accès indexé est déjà total : hors bornes, il rend `undefined` sans lever.',
				en: 'Indexed access is already total: out of range, it returns `undefined` without throwing.'
			},
			{
				fr: 'Aucun test n’est nécessaire, l’expression suffit.',
				en: 'No test is needed, the expression is enough.'
			}
		],
		why: {
			fr: 'Le type de retour `number | undefined` décrit exactement ce que l’accès produit déjà.',
			en: 'The `number | undefined` return type describes exactly what the access already produces.'
		}
	})
];
