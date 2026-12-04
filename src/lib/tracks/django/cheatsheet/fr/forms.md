# Formulaires

Un formulaire est un objet qui valide des données et les convertit en types
Python. C'est la seule porte qui applique `blank`, `max_length` et les
validateurs du modèle — `save()` ne les appelle jamais.

## Lié ou non lié

```python
form = SearchForm()                    # non lié : rien à valider
form = SearchForm({})                  # lié, et invalide
form = SearchForm({"q": "nuit"})       # lié, à valider
form = SearchForm(initial={"q": "nuit"})  # pré-rempli, non lié
```

| Attribut | Non lié | Lié |
|---|---|---|
| `is_bound` | `False` | `True` |
| `is_valid()` | `False`, sans erreur | dépend des données |
| `errors` | vide | un message par champ refusé |
| `cleaned_data` | n'existe pas | après validation seulement |

`cleaned_data` n'est posé que par `is_valid()` (ou par une lecture de `errors`) :
y accéder avant lève `AttributeError`.

## Validation

```python
def clean_pages(self):
    pages = self.cleaned_data["pages"]
    if pages > 5000:
        raise forms.ValidationError("trop long")
    return pages
```

`clean_<champ>()` s'exécute après la validation du champ : rendre une valeur la
remplace dans `cleaned_data`, lever `ValidationError` attache l'erreur au champ.

Le nettoyage standard fait déjà du travail :

| Champ | Entrée | `cleaned_data` |
|---|---|---|
| `CharField` | `"  nuit "` | `"nuit"` (espaces retirés) |
| `IntegerField` | `"12"` | `12` |
| `IntegerField(required=False)` | `""` | `None` |
| `BooleanField` | absent | `False` |

## `ModelForm`

```python
class BookForm(forms.ModelForm):
    class Meta:
        model = Book
        fields = ["title", "pages"]
```

`fields` (ou `exclude`) est obligatoire : exposer tout un modèle par accident est
une fuite, donc ce n'est pas un défaut.

```python
form = BookForm(data, instance=book)   # modification
if form.is_valid():
    book = form.save()                 # full_clean() puis save()
```

`form.is_valid()` passe par `full_clean()` du modèle : `max_length`, `blank` et
les validateurs comptent enfin. `commit=False` rend une instance non enregistrée,
et un many-to-many exige alors `form.save_m2m()` après le `save()`.

## Rendu et erreurs

```html
<form method="post">
  {% csrf_token %}
  {{ form.as_p }}
  <button type="submit">Envoyer</button>
</form>
```

| Écriture | Contenu |
|---|---|
| `form.errors` | dict champ → liste de messages |
| `form.errors.as_json()` | le même dict en JSON |
| `form.errors.get("pages")` | les messages d'un champ |
| `form.non_field_errors()` | les erreurs du `clean()` global |

Le jeton `{% csrf_token %}` n'est pas optionnel : sans lui, le middleware répond
403 avant la vue.

## Pièges

- un formulaire avec `initial` seul n'est pas lié : `is_valid()` rend `False` ;
- `{}` est un formulaire lié et invalide, ce qui n'est pas la même chose ;
- `form.save()` appelle `full_clean()`, `book.save()` non — d'où des données
  valides par le formulaire et invalides par l'ORM ;
- un champ `required=False` sur un entier rend `None`, sur un texte rend `""` ;
- `commit=False` n'écrit rien, pas même la clé primaire.
