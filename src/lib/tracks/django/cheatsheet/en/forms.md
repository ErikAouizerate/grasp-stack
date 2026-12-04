# Forms

A form is an object that validates data and converts it to Python types. It is
the only door that enforces `blank`, `max_length` and the model’s validators —
`save()` never calls them.

## Bound or unbound

```python
form = SearchForm()                    # unbound: nothing to validate
form = SearchForm({})                  # bound, and invalid
form = SearchForm({"q": "nuit"})       # bound, to validate
form = SearchForm(initial={"q": "nuit"})  # pre-filled, unbound
```

| Attribute | Unbound | Bound |
|---|---|---|
| `is_bound` | `False` | `True` |
| `is_valid()` | `False`, without errors | depends on the data |
| `errors` | empty | one message per rejected field |
| `cleaned_data` | does not exist | after validation only |

`cleaned_data` is only set by `is_valid()` (or by reading `errors`): accessing it
before raises `AttributeError`.

## Validation

```python
def clean_pages(self):
    pages = self.cleaned_data["pages"]
    if pages > 5000:
        raise forms.ValidationError("too long")
    return pages
```

`clean_<field>()` runs after the field’s validation: returning a value replaces
it in `cleaned_data`, raising `ValidationError` attaches the error to the field.

Standard cleaning already does work:

| Field | Input | `cleaned_data` |
|---|---|---|
| `CharField` | `"  nuit "` | `"nuit"` (spaces stripped) |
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

`fields` (or `exclude`) is mandatory: accidentally exposing a whole model is a
leak, so it is not a default.

```python
form = BookForm(data, instance=book)   # modification
if form.is_valid():
    book = form.save()                 # full_clean() then save()
```

`form.is_valid()` goes through the model’s `full_clean()`: `max_length`, `blank`
and validators finally count. `commit=False` returns an unsaved instance, and a
many-to-many then requires `form.save_m2m()` after the `save()`.

## Rendering and errors

```html
<form method="post">
  {% csrf_token %}
  {{ form.as_p }}
  <button type="submit">Send</button>
</form>
```

| Spelling | Content |
|---|---|
| `form.errors` | dict field → list of messages |
| `form.errors.as_json()` | the same dict as JSON |
| `form.errors.get("pages")` | one field’s messages |
| `form.non_field_errors()` | the errors of the global `clean()` |

The `{% csrf_token %}` token is not optional: without it the middleware answers
403 before the view.

## Traps

- a form with `initial` alone is not bound: `is_valid()` returns `False`;
- `{}` is a bound, invalid form, which is not the same thing;
- `form.save()` calls `full_clean()`, `book.save()` does not — hence data valid
  through the form and invalid through the ORM;
- `required=False` on an integer returns `None`, on a text field returns `""`;
- `commit=False` writes nothing, not even the primary key.
