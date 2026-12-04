# Views and URLs

A view receives a request and returns a response. A URL maps a pattern to a view
and, when given a name, becomes reversible. The rest is comfort.

## The minimum

```python
# shop/views.py
from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, render


def detail(request, pk):
    book = get_object_or_404(Book, pk=pk)
    return HttpResponse(book.title)


def counts(request):
    return JsonResponse({"books": Book.objects.count()})
```

```python
# shop/urls.py
urlpatterns = [
    path("livres/<int:pk>/", views.detail, name="book-detail"),
    path("livres/", views.counts, name="book-counts"),
]
```

A view **always** returns a response: `None` is refused (`ValueError`, “it
returned None instead”), and a dict goes no further — the handler breaks on an
object missing a response’s attributes.

## Request

| Spelling | Result |
|---|---|
| `request.GET["page"]` | `KeyError` when missing |
| `request.GET.get("page")` | `None` when missing |
| `request.GET.get("page", "1")` | the default |
| `request.GET.getlist("page")` | every value |
| `request.method` | upper case, `"GET"`, `"POST"` |
| `request.body` | the raw body, as `bytes` |
| `request.POST` | a `QueryDict`, empty for JSON |
| `request.user` | the user or `AnonymousUser` |

`request.GET` is a `QueryDict`: several values per key, so `get()` returns the
last one and `getlist()` returns them all.

A JSON body is read from `body`:

```python
payload = json.loads(request.body or b"{}")
```

## Responses

| Class | Use |
|---|---|
| `HttpResponse("text")` | controlled body, default `content_type` `text/html` |
| `HttpResponse(status=204)` | empty body, explicit code |
| `JsonResponse({"ok": True})` | serialised dict + `application/json` |
| `JsonResponse([…], safe=False)` | a list: `safe=False` is mandatory |
| `HttpResponseRedirect(url)` | 302 to a built URL |
| `render(request, "x.html", ctx)` | template + context → `HttpResponse` |

## URL and `reverse`

```python
from django.urls import reverse, resolve

reverse("book-detail", kwargs={"pk": 2})   # '/livres/2/'
resolve("/livres/2/").func                  # the view
```

Changing the pattern only breaks `urls.py`, because the rest of the code cites
the name. Two routes sharing a name raise nothing: `reverse` returns the last one
declared.

## Class-based views

```python
from django.views import View


class BookDetail(View):
    def get(self, request, pk):
        return HttpResponse(pk)
```

`as_view()` dispatches on the method named after the lowercase verb: a missing
`post()` gives a 405, which is the right way to refuse a verb.

| Function | Class |
|---|---|
| `@require_POST` | a `post()` method |
| `@login_required` | `LoginRequiredMixin` |
| `if request.method != "POST": return HttpResponse(status=405)` | no method = 405 |

## Errors

| Situation | Response |
|---|---|
| missing object, `get_object_or_404` | `Http404` → 404 |
| missing object, uncaught `get()` | 500 |
| refused verb | 405 |
| missing CSRF token on a `POST` | 403 |
| uncaught exception | 500 (`500.html` when `DEBUG=False`) |

`Http404` is an exception, not a return: Django is what turns it into a page, and
that is why it surfaces in a test or a drill.
