import { d } from './helpers.ts';

/**
 * The data every drill of this theme runs against. `stock` has a default, so a
 * drill can show what an omitted column really receives.
 */
const schema = `CREATE TABLE articles (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, prix INTEGER NOT NULL, stock INTEGER NOT NULL DEFAULT 0);
CREATE TABLE livraisons (id INTEGER PRIMARY KEY, article INTEGER NOT NULL, quantite INTEGER NOT NULL);
INSERT INTO articles (id, nom, prix, stock) VALUES (1, 'clavier', 30, 4), (2, 'souris', 15, 0), (3, 'ecran', 120, 2);
INSERT INTO livraisons (id, article, quantite) VALUES (1, 1, 2), (2, 3, 1);`;

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Insérer une ligne', en: 'Insert a row' },
		signature: schema,
		prompt: {
			fr: 'Insère un article `cable` à 5 sans préciser `id` ni `stock`, et renvoie l’`id` et le `stock` attribués.',
			en: 'Insert an article `cable` at 5 without giving `id` or `stock`, and return the assigned `id` and `stock`.'
		},
		examples: [
			['', '4|0'],
			['DELETE FROM articles WHERE id = 3;', '3|0']
		],
		solution: "INSERT INTO articles(nom, prix) VALUES ('cable', 5) RETURNING id, stock;",
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'Les colonnes absentes prennent leur défaut — le prochain `rowid` pour l’`id`, `0` pour le stock — et `RETURNING` renvoie la ligne écrite.',
			en: 'The missing columns take their default — the next `rowid` for the `id`, `0` for the stock — and `RETURNING` returns the row as written.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Tous les prix', en: 'Every price' },
		signature: schema,
		prompt: {
			fr: 'Augmente tous les prix de 5 et renvoie l’`id` et le nouveau prix.',
			en: 'Raise every price by 5 and return the `id` and the new price.'
		},
		examples: [
			['', '1|35\n2|20\n3|125'],
			['DELETE FROM articles WHERE id = 1;', '2|20\n3|125']
		],
		solution: 'UPDATE articles SET prix = prix + 5 RETURNING id, prix;',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'Sans `WHERE`, l’`UPDATE` touche chaque ligne : c’est l’erreur qu’aucune sauvegarde ne rattrape.',
			en: 'Without a `WHERE`, the `UPDATE` hits every row: that is the mistake no backup undoes in time.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Réassort', en: 'Restock' },
		signature: schema,
		prompt: {
			fr: 'Ajoute 5 au stock de l’article 4 (`hub` à 40) : crée-le s’il n’existe pas, additionne le stock sinon, et renvoie l’`id` et le stock final.',
			en: 'Add 5 to article 4’s stock (`hub` at 40): create it if it does not exist, add to the stock otherwise, and return the `id` and the final stock.'
		},
		examples: [
			['', '4|5'],
			["INSERT INTO articles (id, nom, prix, stock) VALUES (4, 'hub', 40, 2);", '4|7']
		],
		solution:
			"INSERT INTO articles(id, nom, prix, stock) VALUES (4, 'hub', 40, 5) ON CONFLICT(id) DO UPDATE SET stock = stock + excluded.stock RETURNING id, stock;",
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`ON CONFLICT(id)` exige une contrainte unique sur `id`, et `excluded.stock` porte la valeur proposée par l’`INSERT`.',
			en: '`ON CONFLICT(id)` requires a unique constraint on `id`, and `excluded.stock` carries the value the `INSERT` proposed.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Livraisons', en: 'Deliveries' },
		signature: schema,
		prompt: {
			fr: 'Ajoute au stock de chaque article la quantité de ses livraisons, et renvoie l’`id` et le nouveau stock.',
			en: 'Add each article’s delivered quantity to its stock, and return the `id` and the new stock.'
		},
		examples: [
			['', '1|6\n3|3'],
			['INSERT INTO livraisons (id, article, quantite) VALUES (3, 2, 5);', '1|6\n2|5\n3|3']
		],
		solution:
			'UPDATE articles SET stock = stock + l.quantite FROM livraisons l WHERE l.article = articles.id RETURNING id, stock;',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`UPDATE … FROM` n’a pas d’`ON` : la correspondance vit dans le `WHERE`, et sans elle chaque ligne prend une livraison au hasard.',
			en: '`UPDATE … FROM` has no `ON`: the match lives in the `WHERE`, and without it each row takes a delivery at random.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Grand nettoyage', en: 'Clean-up' },
		signature: schema,
		prompt: {
			fr: 'Supprime les articles qui apparaissent dans `livraisons`, et renvoie leur nom.',
			en: 'Delete the articles that appear in `livraisons`, and return their name.'
		},
		examples: [
			['', 'clavier\necran'],
			['DELETE FROM livraisons WHERE article = 3;', 'clavier']
		],
		solution: 'DELETE FROM articles WHERE id IN (SELECT article FROM livraisons) RETURNING nom;',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`IN (SELECT …)` accepte plusieurs valeurs là où `= (SELECT …)` n’en garde qu’une, la première.',
			en: '`IN (SELECT …)` accepts several values where `= (SELECT …)` keeps only one, the first.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Virement de stock', en: 'Stock transfer' },
		signature: schema,
		prompt: {
			fr: 'En une seule transaction, retire 1 au stock de l’article 1, ajoute-le à l’article 3, puis affiche l’`id` et le stock des deux.',
			en: 'In a single transaction, take 1 from article 1’s stock, add it to article 3, then show the `id` and stock of both.'
		},
		examples: [
			['', '1|3\n3|3'],
			['DELETE FROM articles WHERE id = 3;', '1|3']
		],
		solution:
			'BEGIN;\nUPDATE articles SET stock = stock - 1 WHERE id = 1;\nUPDATE articles SET stock = stock + 1 WHERE id = 3;\nCOMMIT;\nSELECT id, stock FROM articles WHERE id IN (1, 3) ORDER BY id;',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`BEGIN … COMMIT` soude les deux `UPDATE` en une seule écriture : le `SELECT` final lit l’état validé, et une ligne absente ne reçoit rien sans faire échouer le `COMMIT`.',
			en: '`BEGIN … COMMIT` welds the two `UPDATE`s into a single write: the final `SELECT` reads the committed state, and a missing row takes nothing without failing the `COMMIT`.'
		}
	})
];
