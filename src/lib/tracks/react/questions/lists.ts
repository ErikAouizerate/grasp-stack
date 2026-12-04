import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'À quoi sert la `key` d’un élément dans une liste ?',
			en: 'What is the `key` of an element in a list for?'
		},
		[
			{ fr: 'À reconnaître un élément d’un rendu à l’autre parmi ses voisins', en: 'To recognise an element across renders among its siblings' },
			{ fr: 'À nommer le composant dans les DevTools', en: 'To name the component in DevTools' },
			{ fr: 'À passer une prop au composant', en: 'To pass a prop to the component' },
			{ fr: 'À trier la liste automatiquement', en: 'To sort the list automatically' }
		],
		0,
		{
			fr: 'Sans clé, React apparie par position : une clé dit quelle ligne est la même quand l’ordre bouge.',
			en: 'Without a key React pairs by position: a key says which row is the same one when the order moves.'
		}
	),
	q(
		'facile',
		{
			fr: 'Où se place la `key` dans un `items.map((item) => <Row item={item} />)` ?',
			en: 'Where does the `key` go in `items.map((item) => <Row item={item} />)`?'
		},
		[
			{ fr: 'Sur l’élément retourné : `<Row key={item.id} item={item} />', en: 'On the returned element: `<Row key={item.id} item={item} />' },
			{ fr: 'Dans `<Row>` : `<Row><i key={item.id} /></Row>', en: 'Inside `<Row>`: `<Row><i key={item.id} /></Row>' },
			{ fr: 'Sur le tableau retourné par `map`', en: 'On the array returned by `map`' },
			{ fr: 'Dans les props : `<Row itemKey={item.id} />', en: 'In the props: `<Row itemKey={item.id} />' }
		],
		0,
		{
			fr: 'C’est le tableau d’éléments que React réconcilie : la clé appartient à chaque élément du tableau, pas à ses enfants.',
			en: 'React reconciles the array of elements: the key belongs to each array element, not to its children.'
		}
	),
	q(
		'facile',
		{
			fr: 'Une liste utilise `key={Math.random()}`. Que se passe-t-il à chaque rendu ?',
			en: 'A list uses `key={Math.random()}`. What happens on every render?'
		},
		[
			{ fr: 'Toutes les lignes sont remontées, leur état est perdu', en: 'Every row remounts, its state is lost' },
			{ fr: 'Rien de visible', en: 'Nothing visible' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'Les lignes sont seulement réordonnées', en: 'The rows are merely reordered' }
		],
		0,
		{
			fr: 'Une clé aléatoire ne correspond jamais d’un rendu à l’autre : React voit une liste entièrement neuve et démonte tout.',
			en: 'A random key never matches across renders: React sees an entirely new list and unmounts everything.'
		}
	),
	q(
		'facile',
		{
			fr: 'Deux listes distinctes peuvent-elles utiliser les mêmes clés ?',
			en: 'Can two distinct lists use the same keys?'
		},
		[
			{ fr: 'Oui : l’unicité ne vaut qu’entre frères d’une même liste', en: 'Yes: uniqueness only holds among siblings of one list' },
			{ fr: 'Non : les clés sont globales au document', en: 'No: keys are global to the document' },
			{ fr: 'Oui, mais React avertit', en: 'Yes, but React warns' },
			{ fr: 'Non, sauf avec des fragments', en: 'No, except with fragments' }
		],
		0,
		{
			fr: 'La réconciliation est locale à un parent : deux listes séparées peuvent nommer leurs lignes `1`, `2`, `3` sans conflit.',
			en: 'Reconciliation is local to a parent: two separate lists can name their rows `1`, `2`, `3` without conflict.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une liste utilise l’index comme clé et son ordre change. Où va l’état local d’une ligne ?',
			en: 'A list uses the index as key and its order changes. Where does a row’s local state go?'
		},
		[
			{ fr: 'Il reste à la position, pas à l’élément', en: 'It stays at the position, not with the item' },
			{ fr: 'Il suit l’élément', en: 'It follows the item' },
			{ fr: 'Il est perdu', en: 'It is lost' },
			{ fr: 'React lève', en: 'React throws' }
		],
		0,
		{
			fr: 'La clé est l’identité : avec l’index, l’identité est la position, donc React garde le composant en place et change seulement ses props.',
			en: 'The key is identity: with the index, identity is the position, so React keeps the component in place and only changes its props.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une liste avec `key={index}` et des champs de saisie : on supprime la première ligne. Que montre la nouvelle première ligne ?',
			en: 'A list with `key={index}` and text inputs: the first row is deleted. What does the new first row show?'
		},
		[
			{ fr: 'La saisie de l’ancienne première ligne', en: 'The old first row’s input' },
			{ fr: 'Une saisie vide', en: 'An empty input' },
			{ fr: 'La saisie de l’ancienne deuxième ligne', en: 'The old second row’s input' },
			{ fr: 'React lève', en: 'React throws' }
		],
		0,
		{
			fr: 'Les positions n’ont pas bougé : la ligne 0 garde son état et reçoit les props de l’élément suivant, ce qui décale tout d’une ligne.',
			en: 'The positions did not move: row 0 keeps its state and receives the next item’s props, shifting everything by one row.'
		}
	),
	q(
		'moyen',
		{
			fr: 'La `key` d’une ligne passe de `a` à `b`. Que fait React de son état local ?',
			en: 'A row’s `key` goes from `a` to `b`. What does React do with its local state?'
		},
		[
			{ fr: 'Il démonte l’ancienne ligne et monte une nouvelle', en: 'It unmounts the old row and mounts a new one' },
			{ fr: 'Il met à jour la ligne existante', en: 'It updates the existing row' },
			{ fr: 'Il copie l’état dans la nouvelle clé', en: 'It copies the state into the new key' },
			{ fr: 'Il avertit et garde l’ancienne', en: 'It warns and keeps the old one' }
		],
		0,
		{
			fr: 'Une clé différente est un élément différent : React démonte, nettoie les effets et repart d’un état neuf.',
			en: 'A different key is a different element: React unmounts, cleans effects and starts from fresh state.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux enfants d’une même liste portent `key="x"`. Que fait React ?',
			en: 'Two children of one list carry `key="x"`. What does React do?'
		},
		[
			{ fr: 'Il avertit que les clés doivent être uniques', en: 'It warns that keys must be unique' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il ignore la seconde ligne', en: 'It ignores the second row' },
			{ fr: 'Il fusionne les deux lignes', en: 'It merges the two rows' }
		],
		0,
		{
			fr: 'La carte des clés ne peut pas contenir deux fois la même : React garde une ligne et signale le doublon en développement.',
			en: 'The key map cannot hold the same entry twice: React keeps one row and reports the duplicate in development.'
		}
	),
	q(
		'moyen',
		{
			fr: 'La `key` est-elle accessible dans les props du composant ?',
			en: 'Is the `key` available in the component’s props?'
		},
		[
			{ fr: 'Non : React l’extrait sur l’élément, il faut passer l’identifiant séparément', en: 'No: React extracts it onto the element, the identifier must be passed separately' },
			{ fr: 'Oui, dans `props.key`', en: 'Yes, in `props.key`' },
			{ fr: 'Oui, mais seulement en développement', en: 'Yes, but only in development' },
			{ fr: 'Oui, dans `props.children.key`', en: 'Yes, in `props.children.key`' }
		],
		0,
		{
			fr: '`key` est un attribut de l’élément, pas une prop : un composant qui a besoin de son identifiant reçoit aussi `id={item.id}`.',
			en: '`key` is an element attribute, not a prop: a component that needs its identifier also receives `id={item.id}`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une liste rend des fragments : comment leur donner des clés ?',
			en: 'A list renders fragments: how are they given keys?'
		},
		[
			{ fr: '`<Fragment key={id}>` importé : la syntaxe courte ne prend pas d’attribut', en: '`<Fragment key={id}>`, imported: the short syntax takes no attribute' },
			{ fr: '`<><i key={id} /></>` sur le premier enfant', en: '`<><i key={id} /></>` on the first child' },
			{ fr: 'Une clé sur le tableau de fragments', en: 'A key on the array of fragments' },
			{ fr: 'Les fragments n’ont pas besoin de clé', en: 'Fragments need no key' }
		],
		0,
		{
			fr: 'Un fragment est un élément : dans une liste, il lui faut une clé, donc la forme longue `Fragment` qui accepte les attributs.',
			en: 'A fragment is an element: in a list it needs a key, so the long `Fragment` form that accepts attributes.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `<Row>` porte une `key` et un état interne. Une nouvelle `key` mais des props identiques : que se passe-t-il ?',
			en: 'A `<Row>` carries a `key` and internal state. A new `key` but identical props: what happens?'
		},
		[
			{ fr: 'Le composant est remonté, son état repart de zéro', en: 'The component remounts, its state starts over' },
			{ fr: 'Rien, les props sont les mêmes', en: 'Nothing, the props are the same' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'Seuls les effets sont rejoués', en: 'Only the effects replay' }
		],
		0,
		{
			fr: 'La clé prime sur les props : React compare d’abord le type et la clé, donc une clé neuve suffit à démonter et remonter le sous-arbre.',
			en: 'The key wins over props: React compares type and key first, so a fresh key is enough to unmount and remount the subtree.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un composant rend `items.map((item) => <li>{item}</li>)` sans clé. Que fait React ?',
			en: 'A component renders `items.map((item) => <li>{item}</li>)` with no key. What does React do?'
		},
		[
			{ fr: 'Il rend la liste et avertit que chaque enfant a besoin d’une clé', en: 'It renders the list and warns that every child needs a key' },
			{ fr: 'Il lève', en: 'It throws' },
			{ fr: 'Il ajoute l’index comme clé sans rien dire', en: 'It adds the index as key silently' },
			{ fr: 'Il rend une seule ligne', en: 'It renders a single row' }
		],
		0,
		{
			fr: 'Sans clé React retombe sur l’index : le rendu passe, mais l’avertissement signale que l’identité dépendra de l’ordre.',
			en: 'Without a key React falls back to the index: the render works, but the warning says identity will depend on order.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une liste triée par nom garde `key={index}`. Après un tri, un champ de saisie reste-t-il sur son élément ?',
			en: 'A list sorted by name keeps `key={index}`. After a sort, does an input stay with its item?'
		},
		[
			{ fr: 'Non : il reste à la position, avec le nom de l’élément qui s’y trouve', en: 'No: it stays at the position, with the name of the item now there' },
			{ fr: 'Oui : le tri ne touche pas aux composants', en: 'Yes: sorting does not touch components' },
			{ fr: 'Oui, si les props sont égales', en: 'Yes, if the props are equal' },
			{ fr: 'React lève au tri', en: 'React throws on sort' }
		],
		0,
		{
			fr: 'Avec l’index, l’identité est la position : le tri change les props de chaque position et laisse l’état sur place, donc la saisie se retrouve sur un autre nom.',
			en: 'With the index, identity is the position: sorting changes each position’s props and leaves state in place, so the input ends up on another name.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Deux listes imbriquées, l’extérieure avec des clés stables, l’intérieure avec l’index. Que se passe-t-il quand l’extérieure se réordonne ?',
			en: 'Two nested lists, the outer with stable keys, the inner with the index. What happens when the outer list reorders?'
		},
		[
			{ fr: 'L’extérieure déplace ses blocs, l’intérieure garde son état par position dans chaque bloc', en: 'The outer moves its blocks, the inner keeps state by position within each block' },
			{ fr: 'Tout est remonté', en: 'Everything remounts' },
			{ fr: 'L’intérieure est démontée', en: 'The inner is unmounted' },
			{ fr: 'React lève sur deux niveaux de clés', en: 'React throws on two levels of keys' }
		],
		0,
		{
			fr: 'Chaque niveau a sa propre réconciliation : une clé extérieure stable déplace le bloc entier, et l’index intérieur reste relatif à ce bloc.',
			en: 'Each level has its own reconciliation: a stable outer key moves the whole block, and the inner index stays relative to that block.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Avec des clés stables, déplacer un élément de la fin au début : que fait React du nœud DOM ?',
			en: 'With stable keys, moving an item from the end to the beginning: what does React do with the DOM node?'
		},
		[
			{ fr: 'Il déplace le nœud existant et garde son état', en: 'It moves the existing node and keeps its state' },
			{ fr: 'Il le démonte et le remonte à la nouvelle place', en: 'It unmounts it and mounts it again in the new place' },
			{ fr: 'Il échange les textes sans toucher aux nœuds', en: 'It swaps the texts without touching the nodes' },
			{ fr: 'Il lève : un élément ne change pas de place', en: 'It throws: an element does not move' }
		],
		0,
		{
			fr: 'La clé retrouve l’élément là où il est : React déplace le nœud DOM et son état de composant, au lieu de tout reconstruire.',
			en: 'The key finds the element wherever it is: React moves the DOM node and its component state instead of rebuilding everything.'
		}
	),
	q(
		'difficile',
		{
			fr: 'On veut qu’un formulaire reparte à zéro quand l’identifiant change. Quelle est la manière la plus directe ?',
			en: 'A form must start over when the identifier changes. What is the most direct way?'
		},
		[
			{ fr: 'Donner au formulaire `key={id}`', en: 'Give the form `key={id}`' },
			{ fr: 'Appeler tous les setters dans un effet', en: 'Call every setter inside an effect' },
			{ fr: 'Changer le type du composant', en: 'Change the component type' },
			{ fr: 'Passer l’identifiant en `defaultValue`', en: 'Pass the identifier as `defaultValue`' }
		],
		0,
		{
			fr: 'Une clé neuve est un composant neuf : tout l’état du sous-arbre repart de zéro, sans effet de synchronisation à écrire.',
			en: 'A fresh key is a fresh component: the whole subtree’s state starts over, with no synchronisation effect to write.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Même clé, mais le type de l’élément passe de `button` à `a`. Que fait React ?',
			en: 'Same key, but the element type changes from `button` to `a`. What does React do?'
		},
		[
			{ fr: 'Il remonte : le type fait partie de l’identité', en: 'It remounts: the type is part of identity' },
			{ fr: 'Il met à jour les attributs', en: 'It updates the attributes' },
			{ fr: 'Il garde l’état et change la balise', en: 'It keeps the state and changes the tag' },
			{ fr: 'Il lève', en: 'It throws' }
		],
		0,
		{
			fr: 'La réconciliation compare le type puis la clé : un type différent au même endroit est un autre élément, la clé ne le sauve pas.',
			en: 'Reconciliation compares type then key: a different type in the same place is another element, the key does not save it.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une liste filtre ses éléments puis les rend avec `key={item.id}`. Que devient l’état d’une ligne filtrée qui revient ?',
			en: 'A list filters its items then renders them with `key={item.id}`. What happens to a filtered row’s state when it comes back?'
		},
		[
			{ fr: 'Il est perdu : la ligne a été démontée en disparaissant', en: 'It is lost: the row was unmounted when it disappeared' },
			{ fr: 'Il est restauré', en: 'It is restored' },
			{ fr: 'Il est conservé mais invisible', en: 'It is kept but invisible' },
			{ fr: 'React lève', en: 'React throws' }
		],
		0,
		{
			fr: 'Filtrer démonte les lignes absentes : une clé permet de reconnaître un retour, pas de survivre à un démontage.',
			en: 'Filtering unmounts absent rows: a key recognises a return, it does not survive a unmount.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Deux enfants de clés égales arrivent dans une liste. Quel est le risque au-delà de l’avertissement ?',
			en: 'Two children with equal keys arrive in a list. What is the risk beyond the warning?'
		},
		[
			{ fr: 'React peut réutiliser le mauvais nœud et afficher le mauvais état', en: 'React can reuse the wrong node and show the wrong state' },
			{ fr: 'Le rendu est plus lent', en: 'The render is slower' },
			{ fr: 'React lève en production', en: 'React throws in production' },
			{ fr: 'Les clés sont fusionnées', en: 'The keys are merged' }
		],
		0,
		{
			fr: 'La clé est la seule identité : deux éléments qui la partagent sont indiscernables, et le nœud gardé peut être celui de l’autre.',
			en: 'The key is the only identity: two elements sharing it are indistinguishable, and the kept node may be the other one.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Une liste affiche des groupes, chacun avec un titre et des lignes. Où placer les clés pour qu’un réordonnancement soit correct ?',
			en: 'A list shows groups, each with a title and rows. Where do keys go so that reordering works?'
		},
		[
			{ fr: 'Une clé par groupe et une clé par ligne, chacune à son niveau', en: 'One key per group and one per row, each at its own level' },
			{ fr: 'Seulement sur les lignes', en: 'Only on rows' },
			{ fr: 'Seulement sur les groupes', en: 'Only on groups' },
			{ fr: 'Une clé unique préfixée sur les lignes, sans clé de groupe', en: 'A single prefixed key on rows, with no group key' }
		],
		0,
		{
			fr: 'Chaque tableau se réconcilie dans son parent : sans clé de groupe, un groupe réordonné est identifié par sa position et ses lignes suivent le mauvais bloc.',
			en: 'Each array reconciles within its parent: without a group key, a reordered group is identified by position and its rows follow the wrong block.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une clé composée `groupe + ":" + id` est-elle nécessaire quand les identifiants sont uniques dans tout le document ?',
			en: 'Is a composite key `group + ":" + id` necessary when identifiers are unique across the document?'
		},
		[
			{ fr: 'Non : l’unicité ne vaut qu’entre frères, l’identifiant suffit', en: 'No: uniqueness only holds among siblings, the identifier suffices' },
			{ fr: 'Oui : React exige des clés globalement uniques', en: 'Yes: React requires globally unique keys' },
			{ fr: 'Oui, sinon React lève', en: 'Yes, otherwise React throws' },
			{ fr: 'Cela dépend du nombre de listes', en: 'It depends on the number of lists' }
		],
		0,
		{
			fr: 'Chaque parent tient sa propre carte de clés : la composition ne sert que si des identifiants se répètent entre les frères d’une même liste.',
			en: 'Each parent keeps its own key map: composition only helps when identifiers repeat among one list’s siblings.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un élément conditionnel rend `on ? <Form key="form" /> : <Help key="form" />`. Que se passe-t-il quand on bascule ?',
			en: 'A conditional renders `on ? <Form key="form" /> : <Help key="form" />`. What happens when toggling?'
		},
		[
			{ fr: 'Le type change : `Form` est démonté et `Help` monté, la clé n’y change rien', en: 'The type changes: `Form` unmounts and `Help` mounts, the key changes nothing' },
			{ fr: 'L’état de `Form` est repris par `Help`', en: '`Form`’s state is taken over by `Help`' },
			{ fr: 'React lève sur la clé partagée', en: 'React throws on the shared key' },
			{ fr: 'Rien ne se passe', en: 'Nothing happens' }
		],
		0,
		{
			fr: 'Deux types différents ne sont jamais le même élément, même clé : la branche inactive est démontée et la nouvelle montée.',
			en: 'Two different types are never the same element, even with the same key: the inactive branch unmounts and the new one mounts.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un `useState` est déclaré dans une ligne de liste, et la liste est rendue avec `key={item.id}`. Où vit l’état ?',
			en: 'A `useState` is declared in a list row, and the list is rendered with `key={item.id}`. Where does the state live?'
		},
		[
			{ fr: 'Dans l’instance de la ligne, identifiée par la clé', en: 'In the row’s instance, identified by the key' },
			{ fr: 'Dans la liste, partagé par toutes les lignes', en: 'In the list, shared by every row' },
			{ fr: 'Dans le tableau d’items', en: 'In the items array' },
			{ fr: 'Dans le module', en: 'In the module' }
		],
		0,
		{
			fr: 'Chaque élément rendu a sa propre fibre : son état suit l’instance, et la clé décide quelle instance survit quand la liste bouge.',
			en: 'Every rendered element has its own fiber: its state follows the instance, and the key decides which instance survives when the list moves.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une liste reçoit des enfants déjà rendus (`children`), et le parent les réordonne. Qui doit porter les clés ?',
			en: 'A list receives already-rendered children (`children`), and the parent reorders them. Who must carry the keys?'
		},
		[
			{ fr: 'Le parent, au moment où il crée chaque enfant', en: 'The parent, when it creates each child' },
			{ fr: 'La liste, en ajoutant une clé dans `Children.map`', en: 'The list, by adding a key in `Children.map`' },
			{ fr: 'Personne : `children` est ordonné', en: 'Nobody: `children` is ordered' },
			{ fr: 'Le premier enfant seulement', en: 'The first child only' }
		],
		0,
		{
			fr: 'La clé se fixe à la création de l’élément : un composant qui reçoit `children` peut les transformer, pas réinventer leur identité après coup.',
			en: 'The key is set when the element is created: a component receiving `children` may transform them, not reinvent their identity afterwards.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `memo(Row)` reçoit les mêmes props, mais la liste lui donne une nouvelle clé. Rend-il ?',
			en: 'A `memo(Row)` receives the same props, but the list gives it a new key. Does it render?'
		},
		[
			{ fr: 'Oui : une clé neuve est un remount, pas une mise à jour mémoïsée', en: 'Yes: a new key is a remount, not a memoised update' },
			{ fr: 'Non : `memo` compare les props', en: 'No: `memo` compares the props' },
			{ fr: 'Il rend une fois sur deux', en: 'It renders every other time' },
			{ fr: 'React lève', en: 'React throws' }
		],
		0,
		{
			fr: '`memo` s’applique à une mise à jour : une clé différente demande un nouveau montage, et `memo` n’a rien à comparer.',
			en: '`memo` applies to an update: a different key asks for a fresh mount, and `memo` has nothing to compare.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une liste utilise `key={item.id}` et l’élément change de type selon une prop (`<li>` ou `<tr>`). Quel est l’effet sur l’état ?',
			en: 'A list uses `key={item.id}` and the element type changes with a prop (`<li>` or `<tr>`). What is the effect on state?'
		},
		[
			{ fr: 'Le changement de type remonte la ligne, clé ou pas', en: 'The type change remounts the row, key or not' },
			{ fr: 'La clé garde l’état', en: 'The key keeps the state' },
			{ fr: 'React lève', en: 'React throws' },
			{ fr: 'Seule la balise change, l’état reste', en: 'Only the tag changes, state stays' }
		],
		0,
		{
			fr: 'Type puis clé : un type différent est un autre élément, donc un démontage, et la clé ne fait que départager deux éléments de même type.',
			en: 'Type then key: a different type is another element, hence a unmount, and the key only tells apart two elements of the same type.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Pourquoi `key={item.id}` vaut-il mieux que `key={item.name}` quand le nom est modifiable ?',
			en: 'Why is `key={item.id}` better than `key={item.name}` when the name is editable?'
		},
		[
			{ fr: 'Parce qu’un nom modifié change la clé et remonte la ligne', en: 'Because an edited name changes the key and remounts the row' },
			{ fr: 'Parce que les noms peuvent contenir des espaces', en: 'Because names may contain spaces' },
			{ fr: 'Parce que React trie par nom', en: 'Because React sorts by name' },
			{ fr: 'Parce qu’une clé ne peut pas être une chaîne', en: 'Because a key cannot be a string' }
		],
		0,
		{
			fr: 'Une clé doit être stable pour la vie de l’élément : un champ éditable en fait une identité mouvante, donc un remount à chaque frappe.',
			en: 'A key must be stable for the element’s lifetime: an editable field makes it a moving identity, hence a remount on every keystroke.'
		}
	),
	q(
		'difficile',
		{
			fr: '`Children.map` avec une fonction qui renvoie un élément déjà clé : que devient sa clé ?',
			en: '`Children.map` with a function returning an already-keyed element: what happens to its key?'
		},
		[
			{ fr: 'Elle est préfixée, donc transformée', en: 'It is prefixed, hence transformed' },
			{ fr: 'Elle est conservée à l’identique', en: 'It is kept as-is' },
			{ fr: 'Elle est supprimée', en: 'It is removed' },
			{ fr: 'React lève sur une clé transformée', en: 'React throws on a transformed key' }
		],
		0,
		{
			fr: '`Children.map` compose les clés avec le chemin de l’enfant (`.$a`) pour garantir l’unicité : le résultat est stable, mais ce n’est plus la chaîne d’origine.',
			en: '`Children.map` composes keys with the child’s path (`.$a`) to guarantee uniqueness: the result is stable, but no longer the original string.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une ligne est rendue hors d’un tableau (`return <li key="a" />`). La clé sert-elle à quelque chose ?',
			en: 'A row is rendered outside an array (`return <li key="a" />`). Is the key useful?'
		},
		[
			{ fr: 'Non : la clé ne départage que des frères d’un même tableau', en: 'No: the key only tells apart siblings of one array' },
			{ fr: 'Oui, elle identifie le composant partout', en: 'Yes, it identifies the component everywhere' },
			{ fr: 'Oui, elle sert au CSS', en: 'Yes, it serves CSS' },
			{ fr: 'Elle provoque un avertissement', en: 'It triggers a warning' }
		],
		0,
		{
			fr: 'Un enfant unique n’a pas de voisin à départager : la clé reste sur l’élément, mais elle n’entre dans aucune comparaison.',
			en: 'A single child has no sibling to be told apart from: the key stays on the element, but enters no comparison.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Une liste utilise `key={index}`. On insère un nouvel élément au début. Que montre la nouvelle première ligne ?',
			en: 'A list uses `key={index}`. A new item is inserted at the beginning. What does the new first row show?'
		},
		[
			{ fr: 'L’état de l’ancienne première ligne, décalé d’une position', en: 'The old first row’s state, shifted by one position' },
			{ fr: 'L’état d’une ligne neuve', en: 'A fresh row’s state' },
			{ fr: 'L’état de l’ancienne dernière ligne', en: 'The old last row’s state' },
			{ fr: 'Rien : React remonte tout', en: 'Nothing: React remounts everything' }
		],
		0,
		{
			fr: 'L’insertion décale les props d’une position : la clé 0 reste sur place et hérite de l’ancien état de la première ligne, qui appartient maintenant au deuxième élément.',
			en: 'The insertion shifts props by one position: key 0 stays put and inherits the first row’s old state, which now belongs to the second item.'
		}
	)
];
