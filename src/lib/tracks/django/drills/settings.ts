import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Clé par défaut', en: 'Default key' },
		signature: 'def default_key_field():',
		prompt: {
			fr: 'Rends le type de clé primaire que le projet déclare par défaut, tel que les réglages le nomment.',
			en: 'Return the primary-key type the project declares by default, as the settings name it.'
		},
		examples: [
			['default_key_field()', "'django.db.models.AutoField'"],
			['default_key_field().split(".")[-1]', "'AutoField'"]
		],
		solution: 'return settings.DEFAULT_AUTO_FIELD',
		hints: [
			{
				fr: 'Ce n’est pas un attribut du modèle mais du projet : le réglage s’appelle `DEFAULT_AUTO_FIELD`.',
				en: 'It is not a model attribute but a project one: the setting is called `DEFAULT_AUTO_FIELD`.'
			},
			{
				fr: '`from django.conf import settings` est déjà chargé : `settings.DEFAULT_AUTO_FIELD` rend le chemin complet de la classe.',
				en: '`from django.conf import settings` is already loaded: `settings.DEFAULT_AUTO_FIELD` returns the class’s full path.'
			}
		],
		why: {
			fr: 'Le réglage nomme une classe par son chemin : c’est ce chemin que `makemigrations` compare d’un projet à l’autre, et qui décide du SQL de la clé.',
			en: 'The setting names a class by its path: that path is what `makemigrations` compares between projects, and what decides the key’s SQL.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Fuseau du projet', en: 'Project time zone' },
		signature: 'def project_timezone():',
		prompt: {
			fr: 'Rends le nom du fuseau horaire configuré pour le projet.',
			en: 'Return the name of the time zone configured for the project.'
		},
		examples: [
			['project_timezone()', "'UTC'"],
			['project_timezone().isupper()', 'True']
		],
		solution: 'return settings.TIME_ZONE',
		hints: [
			{
				fr: 'Ce n’est pas `timezone.now()` : la question porte sur le réglage, pas sur l’instant.',
				en: 'It is not `timezone.now()`: the question is about the setting, not the instant.'
			},
			{
				fr: '`settings.TIME_ZONE` rend une chaîne IANA, que `timezone.get_current_timezone()` sait convertir.',
				en: '`settings.TIME_ZONE` returns an IANA string, which `timezone.get_current_timezone()` can convert.'
			}
		],
		why: {
			fr: '`TIME_ZONE` ne change pas le stockage quand `USE_TZ=True` : il décide de l’heure affichée et de celle qu’utilisent les formulaires.',
			en: '`TIME_ZONE` does not change storage when `USE_TZ=True`: it decides the displayed hour and the one forms use.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Rendre conscient', en: 'Make aware' },
		signature: 'def aware_iso(year, month, day):',
		prompt: {
			fr: 'Construis un `datetime` conscient pour cette date à minuit, puis rends sa forme ISO (celle d’`isoformat()`).',
			en: 'Build an aware `datetime` for that date at midnight, then return its ISO form (as `isoformat()` gives it).'
		},
		examples: [
			['aware_iso(2024, 3, 1)', "'2024-03-01T00:00:00+00:00'"],
			['aware_iso(1972, 11, 1)', "'1972-11-01T00:00:00+00:00'"]
		],
		solution: 'return timezone.make_aware(datetime(year, month, day)).isoformat()',
		hints: [
			{
				fr: 'Un `datetime` construit à la main est naïf : Django refuse de le comparer à une colonne consciente sans le convertir.',
				en: 'A hand-built `datetime` is naive: Django refuses to compare it to an aware column without converting it.'
			},
			{
				fr: '`timezone.make_aware(dt)` l’attache au fuseau courant, et `isoformat()` écrit le décalage.',
				en: '`timezone.make_aware(dt)` attaches it to the current zone, and `isoformat()` writes the offset.'
			}
		],
		why: {
			fr: '`make_aware` applique `TIME_ZONE` (ici UTC) : la même date afficherait `+01:00` avec un fuseau européen — le réglage décide du décalage écrit.',
			en: '`make_aware` applies `TIME_ZONE` (UTC here): the same date would print `+01:00` with a European zone — the setting decides the written offset.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Naïf ou conscient', en: 'Naive or aware' },
		signature: 'def awareness(year, month, day):',
		prompt: {
			fr: 'Rends la liste `[is_naive(naïf), is_naive(conscient)]` pour un `datetime` construit à la main puis passé à `make_aware()`.',
			en: 'Return the list `[is_naive(naive), is_naive(aware)]` for a hand-built `datetime` then passed to `make_aware()`.'
		},
		examples: [
			['awareness(2024, 1, 1)', '[True, False]'],
			['awareness(2024, 1, 1) == [True, False]', 'True']
		],
		solution:
			'moment = datetime(year, month, day)\nreturn [timezone.is_naive(moment), timezone.is_naive(timezone.make_aware(moment))]',
		hints: [
			{
				fr: 'La question porte sur le `tzinfo` : deux appels à `is_naive` sur deux objets, l’un avant la conversion, l’autre après.',
				en: 'The question is about `tzinfo`: two `is_naive` calls on two objects, one before the conversion, one after.'
			},
			{
				fr: '`timezone.is_naive()` existe, symétrique de `is_aware()`, et `make_aware` transforme un naïf en conscient.',
				en: '`timezone.is_naive()` exists, symmetric to `is_aware()`, and `make_aware` turns a naive one into an aware one.'
			}
		],
		why: {
			fr: 'Avec `USE_TZ=True`, Django avertit (`RuntimeWarning`) dès qu’on enregistre un `datetime` naïf : la base garde de l’UTC, un naïf est donc une heure sans fuseau, pas minuit local.',
			en: 'With `USE_TZ=True`, Django warns (`RuntimeWarning`) as soon as a naive `datetime` is saved: the database keeps UTC, so a naive value is a time without a zone, not local midnight.'
		}
	})
];
