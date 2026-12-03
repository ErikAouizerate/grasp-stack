import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Arguments du programme', en: 'Program arguments' },
		signature: 'export function programArgs(argv) {',
		prompt: {
			fr: 'Renvoie les arguments du programme, ceux qui suivent le script dans `process.argv`.',
			en: 'Return the program’s arguments, the ones after the script in `process.argv`.'
		},
		examples: [
			["programArgs(['/usr/bin/node', '/srv/app.js', '--port', '3000'])", '["--port","3000"]'],
			["programArgs(['/usr/bin/node', '/srv/app.js'])", '[]']
		],
		solution: 'return argv.slice(2);',
		hints: [
			{
				fr: 'Les deux premières entrées ne sont jamais des arguments : la liste commence par l’exécutable, puis le script.',
				en: 'The first two entries are never arguments: the list starts with the executable, then the script.'
			},
			{
				fr: '`slice` prend l’indice de départ et laisse le tableau reçu intact, ce que `splice` ne ferait pas.',
				en: '`slice` takes the starting index and leaves the received array untouched, which `splice` would not.'
			}
		],
		why: {
			fr: '`argv[0]` est l’exécutable et `argv[1]` le script : un `slice(1)` glisserait le chemin du script dans les arguments du programme.',
			en: '`argv[0]` is the executable and `argv[1]` the script: a `slice(1)` would slip the script path into the program’s arguments.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Nombre dans l’environnement', en: 'Number from the environment' },
		signature: 'export function envInt(name, fallback) {',
		prompt: {
			fr: 'Lis la variable d’environnement `name` et renvoie-la en nombre entier, ou `fallback` quand elle est absente ou n’est pas un entier.',
			en: 'Read the environment variable `name` and return it as an integer, or `fallback` when it is missing or not an integer.'
		},
		examples: [
			["(process.env.DRILL_PORT = '8080', envInt('DRILL_PORT', 3000))", '8080'],
			["(delete process.env.DRILL_PORT, envInt('DRILL_PORT', 3000))", '3000'],
			["(process.env.DRILL_PORT = 'abc', envInt('DRILL_PORT', 3000))", '3000']
		],
		solution:
			"const raw = process.env[name];\nconst value = Number.parseInt(raw ?? '', 10);\nreturn Number.isNaN(value) ? fallback : value;",
		hints: [
			{
				fr: 'La variable est absente ou présente, et une variable présente reste du texte : les deux cas se traitent séparément.',
				en: 'The variable is either missing or present, and a present variable is still text: the two cases are handled separately.'
			},
			{
				fr: '`Number.parseInt` rend `NaN` sur du texte qui n’est pas un nombre, et `Number.isNaN` est le test qui décide.',
				en: '`Number.parseInt` returns `NaN` on text that is not a number, and `Number.isNaN` is the test that decides.'
			}
		],
		why: {
			fr: '`process.env` ne rend que des chaînes ou `undefined` : sans `parseInt` la fonction sortirait `"8080"`, et `Number("")` vaut `0`, donc une variable absente deviendrait un zéro silencieux.',
			en: '`process.env` only hands out strings or `undefined`: without `parseInt` the function would return `"8080"`, and `Number("")` is `0`, so a missing variable would turn into a silent zero.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Sonder un pid', en: 'Probe a pid' },
		signature: 'export function isAlive(pid) {',
		prompt: {
			fr: 'Renvoie `true` si le processus `pid` existe encore, `false` sinon, sans rien lui envoyer.',
			en: 'Return `true` if the process `pid` still exists, `false` otherwise, without sending it anything.'
		},
		examples: [
			['isAlive(process.pid)', 'true'],
			['isAlive(2 ** 30)', 'false']
		],
		solution: 'try {\n  process.kill(pid, 0);\n  return true;\n} catch {\n  return false;\n}',
		hints: [
			{
				fr: 'Un pid absent ne se voit pas dans une valeur de retour : il faut une opération qui échoue quand le processus n’est plus là.',
				en: 'A missing pid does not show up in a return value: you need an operation that fails when the process is gone.'
			},
			{
				fr: '`process.kill` accepte un numéro de signal, et le signal `0` est celui qui ne tue rien.',
				en: '`process.kill` takes a signal number, and signal `0` is the one that kills nothing.'
			}
		],
		why: {
			fr: 'Le signal `0` est une sonde : il n’aboutit que si le pid répond et lève `ESRCH` sinon, donc la réponse inhabituelle est une exception, pas un booléen.',
			en: 'Signal `0` is a probe: it only succeeds when the pid answers and raises `ESRCH` otherwise, so the unusual answer is an exception, not a boolean.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Lire des drapeaux', en: 'Read flags' },
		signature: 'export function parseFlags(argv) {',
		prompt: {
			fr: 'Transforme une liste d’arguments en objet de drapeaux : `--cle=valeur` et `--cle valeur` donnent tous deux la valeur en chaîne.',
			en: 'Turn a list of arguments into a flag object: `--key=value` and `--key value` both yield the value as a string.'
		},
		examples: [
			["parseFlags(['--port=3000', '--host', 'localhost'])", '{"port":"3000","host":"localhost"}'],
			['parseFlags([])', '{}']
		],
		solution:
			"const flags = {};\nfor (let index = 0; index < argv.length; index += 1) {\n  const arg = argv[index];\n  if (!arg.startsWith('--')) continue;\n  const [key, inline] = arg.slice(2).split('=');\n  flags[key] = inline ?? argv[++index];\n}\nreturn flags;",
		hints: [
			{
				fr: 'Le `=` est optionnel : dans un cas la valeur tient dans l’argument, dans l’autre elle est dans le suivant, qu’il faut sauter.',
				en: 'The `=` is optional: in one case the value sits inside the argument, in the other it sits in the next one, which must be skipped.'
			},
			{
				fr: 'Un `split("=")` rend un tableau d’un ou deux éléments, et une déstructuration laisse `undefined` quand la valeur manque.',
				en: 'A `split("=")` returns an array of one or two items, and destructuring leaves `undefined` when the value is absent.'
			}
		],
		why: {
			fr: 'Le second élément du `split` vaut `undefined` pour `--host` : `??` prend alors l’argument suivant, et `++index` le consomme pour que la boucle ne le relise pas.',
			en: 'The second item of the `split` is `undefined` for `--host`: `??` then takes the next argument, and `++index` consumes it so the loop never reads it again.'
		}
	})
];
