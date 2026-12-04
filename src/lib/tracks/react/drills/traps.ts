import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Défauts', en: 'Defaults' },
		signature: 'export function Settings({ theme = "light", retries = 0 }) {',
		prompt: {
			fr: 'Affiche `theme:retries`. Les valeurs par défaut s’appliquent quand la prop est `undefined`, pas quand elle est `null`.',
			en: 'Render `theme:retries`. Defaults apply when the prop is `undefined`, not when it is `null`.'
		},
		examples: [
			['const v = await mount(h(Settings, {})); return v.text();', '"light:0"'],
			[
				'const v = await mount(h(Settings, { theme: null, retries: null })); return v.text();',
				'"null:null"'
			]
		],
		solution: "return h('i', null, theme + ':' + retries);",
		hints: [
			{
				fr: 'Une valeur par défaut en destructuration ne remplace que `undefined` : `null` est une valeur choisie, pas une absence.',
				en: 'A destructuring default only replaces `undefined`: `null` is a chosen value, not an absence.'
			},
			{
				fr: '`{ theme = "light" }` suffit ; `null` traverse, donc la concaténation affiche `null`.',
				en: '`{ theme = "light" }` is enough; `null` passes through, so concatenation prints `null`.'
			}
		],
		why: {
			fr: 'C’est la règle des défauts par défaut (`??` de la destructuration) : `null` reste `null`, et un composant qui veut traiter les deux doit le faire explicitement.',
			en: 'That is the default-rule of defaults (destructuring’s `??`): `null` stays `null`, and a component wanting both handled must do it explicitly.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Après coup', en: 'After the fact' },
		signature: 'export function Delayed() {',
		prompt: {
			fr: 'Un bouton qui, 10 ms après le clic, ajoute un au compteur. Deux clics rapides doivent donner deux, pas un.',
			en: 'A button that adds one to the counter 10 ms after the click. Two quick clicks must give two, not one.'
		},
		examples: [
			[
				`const v = await mount(h(Delayed));
await v.click('button');
await v.flush(30);
return v.find('i').textContent;`,
				'"1"'
			],
			[
				`const v = await mount(h(Delayed));
await v.click('button');
await v.click('button');
await v.flush(30);
return v.find('i').textContent;`,
				'"2"'
			]
		],
		solution:
			"const [count, setCount] = useState(0);\nreturn h('div', null,\n  h('button', { onClick: () => setTimeout(() => setCount((n) => n + 1), 10) }, '+'),\n  h('i', null, count));",
		hints: [
			{
				fr: 'Les deux minuteries capturent le `count` du clic : `count + 1` vaut deux fois `1`.',
				en: 'Both timers capture the click’s `count`: `count + 1` is `1` twice.'
			},
			{
				fr: '`setCount((n) => n + 1)` lit la valeur au moment de l’application, pas au moment du clic.',
				en: '`setCount((n) => n + 1)` reads the value when it is applied, not when the click happened.'
			}
		],
		why: {
			fr: 'Un délai ne prolonge pas la portée : la fermeture reste celle du clic, et seule la forme fonctionnelle fait entrer la seconde mise à jour dans le compte.',
			en: 'A delay does not extend scope: the closure stays that of the click, and only the functional form lets the second update count.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Champ dépendant', en: 'Field dependency' },
		signature: 'export function Search({ filters, log }) {',
		prompt: {
			fr: 'Incrémente `log.n` dans un effet quand `filters.query` change, pas quand le parent re-rend avec un nouvel objet `filters` de même `query`. Affiche `filters.query`.',
			en: 'Increment `log.n` in an effect when `filters.query` changes, not when the parent re-renders with a new `filters` object of the same `query`. Render `filters.query`.'
		},
		examples: [
			[
				`const log = { n: 0 };
const v = await mount(h(Search, { filters: { query: 'a' }, log }));
await v.rerender(h(Search, { filters: { query: 'a' }, log }));
return [log.n, v.text()];`,
				'[1,"a"]'
			],
			[
				`const log = { n: 0 };
const v = await mount(h(Search, { filters: { query: 'a' }, log }));
await v.rerender(h(Search, { filters: { query: 'b' }, log }));
return [log.n, v.text()];`,
				'[2,"b"]'
			]
		],
		solution:
			"useEffect(() => {\n  log.n++;\n}, [filters.query]);\nreturn h('i', null, filters.query);",
		hints: [
			{
				fr: 'Un objet `filters` neuf à chaque rendu est une dépendance instable : c’est le champ lu qui doit décider.',
				en: 'A fresh `filters` object on every render is an unstable dependency: the field being read must decide.'
			},
			{
				fr: '`[filters.query]` plutôt que `[filters]` : la comparaison porte sur la chaîne, pas sur la référence.',
				en: '`[filters.query]` rather than `[filters]`: the comparison is on the string, not the reference.'
			}
		],
		why: {
			fr: 'La dépendance doit nommer ce qui compte : un champ primitif ne change que quand la valeur change, alors qu’un objet recréé change à chaque rendu.',
			en: 'The dependency must name what matters: a primitive changes only when its value does, whereas a recreated object changes on every render.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Nombre saisi', en: 'Typed number' },
		signature: 'export function Amount() {',
		prompt: {
			fr: 'Un champ `<input type="number">` contrôlé par l’état, et un `<output>` qui affiche `typeof amount:amount`. La valeur doit rester exactement ce qui a été tapé.',
			en: 'A `<input type="number">` controlled by state, and an `<output>` showing `typeof amount:amount`. The value must stay exactly what was typed.'
		},
		examples: [
			[
				`const v = await mount(h(Amount));
await v.type('#amount', '42');
return v.find('output').textContent;`,
				'"string:42"'
			],
			[
				`const v = await mount(h(Amount));
await v.type('#amount', '1.5');
return v.find('output').textContent;`,
				'"string:1.5"'
			]
		],
		solution:
			"const [amount, setAmount] = useState('');\nreturn h('div', null,\n  h('input', {\n    id: 'amount',\n    type: 'number',\n    value: amount,\n    onChange: (event) => setAmount(event.target.value)\n  }),\n  h('output', null, typeof amount + ':' + amount));",
		hints: [
			{
				fr: '`event.target.value` ne devient pas un nombre avec `type="number"` : le DOM rend une chaîne.',
				en: '`event.target.value` does not become a number with `type="number"`: the DOM returns a string.'
			},
			{
				fr: 'Garder la chaîne dans l’état, et convertir au moment de l’utiliser.',
				en: 'Keep the string in state, and convert when using it.'
			}
		],
		why: {
			fr: 'Un champ contrôlé affiche l’état tel quel : convertir à la frappe perd les états intermédiaires (`1.`), alors que garder la chaîne laisse la saisie fidèle.',
			en: 'A controlled field displays state as-is: converting on input loses intermediate states (`1.`), whereas keeping the string keeps typing faithful.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'HTML discordant', en: 'Mismatched HTML' },
		signature: 'export function Stamp({ version }) {',
		setup: [
			"import { renderToString } from 'react-dom/server';",
			"import { hydrateRoot } from 'react-dom/client';"
		],
		prompt: {
			fr: 'Affiche `version` dans un `<p>`. Le HTML du serveur peut différer du premier rendu client : l’hydratation doit aboutir au rendu client.',
			en: 'Render `version` in a `<p>`. The server HTML may differ from the first client render: hydration must end on the client render.'
		},
		examples: [
			[
				`const target = document.createElement('div');
target.innerHTML = renderToString(h(Stamp, { version: 'server' }));
document.body.append(target);
let root;
await act(async () => {
  root = hydrateRoot(target, h(Stamp, { version: 'client' }));
});
const text = target.textContent;
await act(async () => { root.unmount(); });
target.remove();
return text;`,
				'"client"'
			],
			[
				`const target = document.createElement('div');
target.innerHTML = renderToString(h(Stamp, { version: 'same' }));
document.body.append(target);
let root;
await act(async () => {
  root = hydrateRoot(target, h(Stamp, { version: 'same' }));
});
const text = target.textContent;
await act(async () => { root.unmount(); });
target.remove();
return text;`,
				'"same"'
			]
		],
		solution: "return h('p', null, version);",
		hints: [
			{
				fr: 'L’hydratation réutilise le HTML seulement s’il correspond : une différence fait re-rendre la racine côté client.',
				en: 'Hydration reuses the HTML only when it matches: a difference makes the root re-render on the client.'
			},
			{
				fr: 'Un `<p>` et un texte, rien d’autre : la version affichée est celle de la prop du rendu client.',
				en: 'A `<p>` and a text, nothing else: the displayed version is the client render’s prop.'
			}
		],
		why: {
			fr: 'React 19 ne rafistole pas un HTML discordant : il signale l’écart et re-rend, donc la page finit sur le rendu client, au prix du travail perdu.',
			en: 'React 19 does not patch mismatched HTML: it reports the gap and re-renders, so the page ends on the client render, at the price of the lost work.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Écouteur unique', en: 'Single listener' },
		signature: 'export function Ping() {',
		prompt: {
			fr: 'Écoute l’événement `ping` sur la fenêtre et compte-les. Sous `StrictMode`, un seul événement doit compter pour un.',
			en: 'Listen to the `ping` event on the window and count them. Under `StrictMode`, one event must count as one.'
		},
		examples: [
			[
				`const v = await mount(h(StrictMode, null, h(Ping)));
await act(async () => {
  window.dispatchEvent(new Event('ping'));
});
return v.text();`,
				'"1"'
			],
			[
				`const v = await mount(h(StrictMode, null, h(Ping)));
await act(async () => {
  window.dispatchEvent(new Event('ping'));
  window.dispatchEvent(new Event('ping'));
});
return v.text();`,
				'"2"'
			]
		],
		solution:
			"const [count, setCount] = useState(0);\nuseEffect(() => {\n  const onPing = () => setCount((n) => n + 1);\n  window.addEventListener('ping', onPing);\n  return () => window.removeEventListener('ping', onPing);\n}, []);\nreturn h('i', null, count);",
		hints: [
			{
				fr: '`StrictMode` monte, démonte et remonte : un écouteur posé sans nettoyage reste en double et compte chaque événement deux fois.',
				en: '`StrictMode` mounts, unmounts and remounts: a listener added without cleanup stays doubled and counts every event twice.'
			},
			{
				fr: '`useEffect` avec `[]`, `addEventListener` puis `return () => removeEventListener(…)`.',
				en: '`useEffect` with `[]`, `addEventListener` then `return () => removeEventListener(…)`.'
			}
		],
		why: {
			fr: 'Le nettoyage rend l’abonnement idempotent : chaque montage retire celui du précédent, ce qui est exactement ce que `StrictMode` vérifie en développement.',
			en: 'Cleanup makes the subscription idempotent: each mount removes the previous one, which is exactly what `StrictMode` checks in development.'
		}
	})
];
