import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Tables créées', en: 'Created tables' },
		signature: 'def table_names():',
		prompt: {
			fr: 'Rends la liste triée des tables que la base contient réellement, telle que l’introspection la rapporte.',
			en: 'Return the sorted list of tables the database really holds, as introspection reports it.'
		},
		examples: [
			[
				'table_names()',
				"['shop_author', 'shop_book', 'shop_book_tags', 'shop_publisher', 'shop_tag']"
			],
			['len(table_names())', '5']
		],
		solution: 'return sorted(connection.introspection.table_names())',
		hints: [
			{
				fr: 'La liste des tables ne se lit pas dans les modèles : elle se demande à la connexion.',
				en: 'The list of tables is not read from the models: you ask the connection.'
			},
			{
				fr: '`connection.introspection.table_names()` rend les noms réels, préfixés par le nom de l’app.',
				en: '`connection.introspection.table_names()` returns the real names, prefixed by the app name.'
			}
		],
		why: {
			fr: 'Le préfixe `shop_` est le label de l’app, et la table de jointure `shop_book_tags` est créée par le champ many-to-many : aucune n’est nommée dans une migration écrite à la main.',
			en: 'The `shop_` prefix is the app label, and the `shop_book_tags` join table is created by the many-to-many field: neither is named in a hand-written migration.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Colonnes d’une table', en: 'Columns of a table' },
		signature: 'def column_names(table):',
		prompt: {
			fr: 'Rends la liste des noms de colonnes de la table `table`, dans l’ordre où la base les décrit.',
			en: 'Return the list of column names of the table `table`, in the order the database describes them.'
		},
		examples: [
			[
				'column_names("shop_book")',
				"['id', 'title', 'pages', 'price', 'published_on', 'in_print', 'author_id', 'publisher_id']"
			],
			['column_names("shop_tag")', "['id', 'name']"]
		],
		solution:
			'with connection.cursor() as cursor:\n    return [column.name for column in connection.introspection.get_table_description(cursor, table)]',
		hints: [
			{
				fr: 'Une clé étrangère ne produit pas une colonne du nom du champ : cherche le suffixe que Django ajoute.',
				en: 'A foreign key does not produce a column named after the field: look for the suffix Django appends.'
			},
			{
				fr: '`connection.introspection.get_table_description(cursor, table)` rend une description par colonne, avec un attribut `name`.',
				en: '`connection.introspection.get_table_description(cursor, table)` returns one description per column, with a `name` attribute.'
			}
		],
		why: {
			fr: '`author` est un objet Python, `author_id` est la colonne : c’est la seule des deux qui existe en SQL, et les migrations ne parlent que de celle-là.',
			en: '`author` is a Python object, `author_id` is the column: only the second exists in SQL, and migrations only talk about that one.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Type SQL d’un champ', en: 'SQL type of a field' },
		signature: 'def column_type(field_name):',
		prompt: {
			fr: 'Rends le type SQL que le champ `field_name` du modèle `Book` produit pour cette connexion, tel que la base le déclare.',
			en: 'Return the SQL type the `Book` field named `field_name` produces for this connection, as the database declares it.'
		},
		examples: [
			['column_type("price")', "'decimal'"],
			['column_type("title")', "'varchar(120)'"]
		],
		solution: 'return Book._meta.get_field(field_name).db_type(connection)',
		hints: [
			{
				fr: 'Le type ne dépend pas seulement du champ : il dépend du moteur, donc de la connexion.',
				en: 'The type does not depend on the field alone: it depends on the engine, hence on the connection.'
			},
			{
				fr: '`_meta.get_field(nom)` rend le champ, `db_type(connection)` le type SQL que `makemigrations` écrirait.',
				en: '`_meta.get_field(name)` returns the field, `db_type(connection)` the SQL type `makemigrations` would write.'
			}
		],
		why: {
			fr: '`DecimalField` n’a pas de type universel : le moteur décide, et c’est `db_type` qui interroge cette décision plutôt que de la supposer.',
			en: '`DecimalField` has no universal type: the engine decides, and `db_type` asks that decision instead of assuming it.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Unique en base', en: 'Unique in the database' },
		signature: 'def unique_constraints(table):',
		prompt: {
			fr: 'Rends la liste triée des colonnes couvertes par une contrainte d’unicité de la table `table`, en excluant la clé primaire. Chaque contrainte est un tuple de noms de colonnes.',
			en: 'Return the sorted list of columns covered by a unique constraint of the table `table`, excluding the primary key. Each constraint is a tuple of column names.'
		},
		examples: [
			['unique_constraints("shop_tag")', "[('name',)]"],
			['unique_constraints("shop_book")', '[]']
		],
		solution:
			'with connection.cursor() as cursor:\n    constraints = connection.introspection.get_constraints(cursor, table)\nreturn sorted(\n    tuple(spec["columns"])\n    for spec in constraints.values()\n    if spec["unique"] and not spec["primary_key"]\n)',
		hints: [
			{
				fr: 'Toutes les contraintes ne sont pas uniques, et la clé primaire est unique par définition : les deux filtres servent.',
				en: 'Not every constraint is unique, and the primary key is unique by definition: both filters matter.'
			},
			{
				fr: '`get_constraints()` rend un dict nom → détail, avec les clés `unique`, `primary_key` et `columns`.',
				en: '`get_constraints()` returns a dict name → detail, with the `unique`, `primary_key` and `columns` keys.'
			}
		],
		why: {
			fr: '`unique=True` descend en index unique : c’est la base qui refuse le doublon (`IntegrityError`), la migration n’a fait que créer cet index.',
			en: '`unique=True` becomes a unique index: the database refuses the duplicate (`IntegrityError`), the migration only created that index.'
		}
	})
];
