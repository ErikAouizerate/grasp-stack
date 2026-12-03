import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Nom du niveau', en: 'Level name' },
		setup: ['enum Level { Low = 1, High }'],
		signature: 'function label(level: Level): string {',
		prompt: {
			fr: "Rends `'high'` pour le niveau haut, `'low'` sinon.",
			en: "Return `'high'` for the high level, `'low'` otherwise."
		},
		examples: [
			['label(Level.High)', '"high"'],
			['Level.High', '2']
		],
		solution: "return level === Level.High ? 'high' : 'low';",
		hints: [
			{
				fr: 'Le membre de l’enum est une valeur comparable, comme un nombre.',
				en: 'The enum member is a comparable value, like a number.'
			},
			{
				fr: 'Une comparaison stricte avec `Level.High` suffit.',
				en: 'A strict comparison with `Level.High` is enough.'
			}
		],
		why: {
			fr: '`High` n’a pas de valeur écrite : il continue `Low`, donc vaut 2 après l’initialisation à 1.',
			en: '`High` has no written value: it continues `Low`, so it is 2 after the 1 initialisation.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Enum de chaînes', en: 'String enum' },
		setup: ["enum Status { Idle = 'idle', Busy = 'busy' }"],
		signature: 'function isBusy(status: Status): boolean {',
		prompt: {
			fr: 'Dis si le statut reçu est `busy`.',
			en: 'Say whether the status received is `busy`.'
		},
		examples: [
			['isBusy(Status.Busy)', 'true'],
			['(Status as unknown as Record<string, unknown>)[0]', 'undefined']
		],
		solution: 'return status === Status.Busy;',
		hints: [
			{
				fr: 'Un enum de chaînes porte ses valeurs, pas ses indices.',
				en: 'A string enum carries its values, not its indices.'
			},
			{
				fr: 'Une comparaison stricte avec `Status.Busy` suffit.',
				en: 'A strict comparison with `Status.Busy` is enough.'
			}
		],
		why: {
			fr: "Les membres sont des chaînes : `Status.Idle === 'idle'`, et aucun mapping inverse n’est émis.",
			en: "The members are strings: `Status.Idle === 'idle'`, and no reverse mapping is emitted."
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Mapping inverse', en: 'Reverse mapping' },
		setup: ['enum Code { Ok, NotFound, Error }'],
		signature: 'function nameOf(code: Code): string {',
		prompt: {
			fr: "Rends le nom du code, ou `'unknown'` pour une valeur hors enum.",
			en: "Return the code’s name, or `'unknown'` for a value outside the enum."
		},
		examples: [
			['nameOf(Code.NotFound)', '"NotFound"'],
			['nameOf(9 as Code)', '"unknown"']
		],
		solution: "return Code[code] ?? 'unknown';",
		hints: [
			{
				fr: 'L’objet de l’enum se lit dans les deux sens : la valeur numérique est une clé.',
				en: 'The enum object reads both ways: the numeric value is a key.'
			},
			{
				fr: '`Code[code]` rend `undefined` hors bornes : `??` fournit le repli.',
				en: '`Code[code]` yields `undefined` out of range: `??` provides the fallback.'
			}
		],
		why: {
			fr: "Le mapping inverse existe pour les membres numériques : `Code[1]` vaut `'NotFound'`, `Code[9]` rien.",
			en: "The reverse mapping exists for numeric members: `Code[1]` is `'NotFound'`, `Code[9]` nothing."
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Valider depuis une chaîne', en: 'Validate from a string' },
		setup: ["enum Role { Admin = 'admin', User = 'user' }"],
		signature: 'function parseRole(raw: string): Role | undefined {',
		prompt: {
			fr: 'Rends le rôle correspondant à la chaîne reçue, ou `undefined` si elle n’en est pas un.',
			en: 'Return the role matching the string received, or `undefined` if it is none.'
		},
		examples: [
			['parseRole("admin")', '"admin"'],
			['parseRole("root")', 'undefined']
		],
		solution: 'return (Object.values(Role) as string[]).includes(raw) ? (raw as Role) : undefined;',
		hints: [
			{
				fr: 'L’enum est un objet à l’exécution : ses valeurs sont énumérables.',
				en: 'The enum is an object at runtime: its values are enumerable.'
			},
			{
				fr: '`Object.values` liste les valeurs ; `includes` décide, puis un cast termine.',
				en: '`Object.values` lists the values; `includes` decides, then a cast finishes the job.'
			}
		],
		why: {
			fr: 'Une chaîne venue de l’extérieur n’est pas un `Role` : il faut tester contre les valeurs réelles.',
			en: 'A string from outside is not a `Role`: it has to be tested against the real values.'
		}
	})
];
