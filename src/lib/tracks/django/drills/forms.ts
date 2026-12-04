import { d } from './helpers.ts';

const SEARCH_FORM = [
	'from django import forms',
	'',
	'',
	'class SearchForm(forms.Form):',
	'    q = forms.CharField(max_length=10)',
	'    pages = forms.IntegerField(min_value=1, required=False)'
];

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Formulaire valide ?', en: 'Valid form?' },
		signature: 'def is_valid(data):',
		setup: SEARCH_FORM,
		prompt: {
			fr: 'Rends `True` quand `data` passe la validation de `SearchForm`, `False` sinon.',
			en: 'Return `True` when `data` passes `SearchForm` validation, `False` otherwise.'
		},
		examples: [
			['is_valid({"q": "nuit"})', 'True'],
			['is_valid({})', 'False']
		],
		solution: 'return SearchForm(data).is_valid()',
		hints: [
			{
				fr: 'Un formulaire se construit avec les données reçues, puis on lui demande son verdict : deux étapes.',
				en: 'A form is built from the received data, then asked for its verdict: two steps.'
			},
			{
				fr: '`SearchForm(data).is_valid()` suffit : `q` est requis, donc l’absence de clé rend `False`.',
				en: '`SearchForm(data).is_valid()` is enough: `q` is required, so a missing key returns `False`.'
			}
		],
		why: {
			fr: '`{}` est un formulaire lié et invalide : `is_valid()` rend `False` à cause de `q`, pas parce que les données manquent.',
			en: '`{}` is a bound, invalid form: `is_valid()` returns `False` because of `q`, not because the data is missing.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Champs en erreur', en: 'Fields in error' },
		signature: 'def error_fields(data):',
		setup: SEARCH_FORM,
		prompt: {
			fr: 'Rends la liste triée des noms de champs refusés par `SearchForm` pour ces données.',
			en: 'Return the sorted list of field names rejected by `SearchForm` for that data.'
		},
		examples: [
			['error_fields({"q": "nuit", "pages": "0"})', "['pages']"],
			['error_fields({"q": "nuit", "pages": "12"})', '[]']
		],
		solution: 'return sorted(SearchForm(data).errors)',
		hints: [
			{
				fr: 'Les erreurs se lisent sur le formulaire validé : inutile de rappeler `is_valid()`, lire `errors` le fait.',
				en: 'Errors are read on the validated form: no need to call `is_valid()` first, reading `errors` does it.'
			},
			{
				fr: '`form.errors` est un dict : ses clés sont les noms de champs, ses valeurs des listes de messages.',
				en: '`form.errors` is a dict: its keys are field names, its values lists of messages.'
			}
		],
		why: {
			fr: '`min_value=1` refuse `0` : c’est le nettoyage du champ qui lève, et l’erreur s’attache au nom du champ, pas au formulaire.',
			en: '`min_value=1` rejects `0`: the field’s cleaning raises, and the error attaches to the field name, not to the form.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Valeurs nettoyées', en: 'Cleaned values' },
		signature: 'def cleaned(data):',
		setup: SEARCH_FORM,
		prompt: {
			fr: 'Rends le dict des valeurs nettoyées de `SearchForm` pour ces données — ou la liste triée des champs en erreur quand la validation échoue.',
			en: 'Return the dict of `SearchForm`’s cleaned values for that data — or the sorted list of fields in error when validation fails.'
		},
		examples: [
			['cleaned({"q": "  nuit ", "pages": "12"})', "{'q': 'nuit', 'pages': 12}"],
			['cleaned({"q": "nuit", "pages": "x"})', "['pages']"]
		],
		solution:
			'form = SearchForm(data)\nif form.is_valid():\n    return dict(form.cleaned_data)\nreturn sorted(form.errors)',
		hints: [
			{
				fr: 'Deux issues possibles : il faut tester la validation, puis choisir quoi rendre.',
				en: 'Two possible outcomes: test the validation, then choose what to return.'
			},
			{
				fr: '`cleaned_data` est un dict ordonné de Python : le convertir en `dict` donne un `repr` stable.',
				en: '`cleaned_data` is an ordered Python dict: converting it to `dict` gives a stable `repr`.'
			}
		],
		why: {
			fr: 'Le nettoyage convertit les types : `"12"` devient `12`, `\'\'` deviendrait `None` sur `pages` non requis, et `\\"x\\"` produit une erreur de champ.',
			en: 'Cleaning converts types: `"12"` becomes `12`, `\'\'` would become `None` on the non-required `pages`, and `"x"` produces a field error.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Enregistrer par le formulaire', en: 'Save through the form' },
		signature: 'def update_pages(pk, raw):',
		setup: [
			'from django import forms',
			'',
			'',
			'class PagesForm(forms.ModelForm):',
			'    class Meta:',
			'        model = Book',
			'        fields = ["pages"]'
		],
		prompt: {
			fr: 'Valide `raw` comme nouvelles `pages` du livre `pk` via `PagesForm`, enregistre par le formulaire, et rends la valeur relue en base. Rends la liste triée des champs en erreur quand la validation échoue.',
			en: 'Validate `raw` as the new `pages` of book `pk` through `PagesForm`, save through the form, and return the value read back from the database. Return the sorted list of fields in error when validation fails.'
		},
		examples: [
			['update_pages(1, "300")', '300'],
			['update_pages(1, "trois cents")', "['pages']"]
		],
		solution:
			'book = Book.objects.get(pk=pk)\nform = PagesForm({"pages": raw}, instance=book)\nif not form.is_valid():\n    return sorted(form.errors)\nform.save()\nreturn Book.objects.get(pk=pk).pages',
		hints: [
			{
				fr: 'Un formulaire de modèle se construit avec les données *et* l’instance à modifier ; c’est elle qui porte les champs absents du formulaire.',
				en: 'A model form is built with the data *and* the instance to modify; that instance carries the fields missing from the form.'
			},
			{
				fr: '`PagesForm(data, instance=book)` puis `form.save()` : le `save()` du formulaire écrit l’instance et rend l’objet.',
				en: '`PagesForm(data, instance=book)` then `form.save()`: the form’s `save()` writes the instance and returns the object.'
			}
		],
		why: {
			fr: '`save()` du formulaire appelle `full_clean()` avant d’écrire : c’est la différence avec `book.save()`, qui aurait accepté `"trois cents"` comme chaîne et laissé la base casser.',
			en: 'The form’s `save()` runs `full_clean()` before writing: that is the difference from `book.save()`, which would have taken `"trois cents"` as a string and let the database break.'
		}
	})
];
