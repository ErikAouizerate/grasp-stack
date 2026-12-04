# Vues et URLs

Une vue reçoit une requête et rend une réponse. Une URL associe un motif à une
vue et, si on lui donne un nom, devient réversible. Le reste est du confort.

## Le minimum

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

Une vue rend **toujours** une réponse : `None` est refusé (`ValueError`, « it
returned None instead »), et un dict ne va pas plus loin — le handler casse sur un
objet qui n’a pas les attributs d’une réponse.

## Requête

| Écriture | Résultat |
|---|---|
| `request.GET["page"]` | `KeyError` si absent |
| `request.GET.get("page")` | `None` si absent |
| `request.GET.get("page", "1")` | le défaut |
| `request.GET.getlist("page")` | toutes les valeurs |
| `request.method` | en majuscules, `"GET"`, `"POST"` |
| `request.body` | le corps brut, en `bytes` |
| `request.POST` | un `QueryDict`, vide pour du JSON |
| `request.user` | l'utilisateur ou `AnonymousUser` |

`request.GET` est un `QueryDict` : plusieurs valeurs par clé, donc `get()` rend
la dernière et `getlist()` les rend toutes.

Un corps JSON se lit sur `body` :

```python
payload = json.loads(request.body or b"{}")
```

## Réponses

| Classe | Usage |
|---|---|
| `HttpResponse("texte")` | corps maîtrisé, `content_type` par défaut `text/html` |
| `HttpResponse(status=204)` | corps vide, code explicite |
| `JsonResponse({"ok": True})` | dict sérialisé + `application/json` |
| `JsonResponse([…], safe=False)` | liste : `safe=False` obligatoire |
| `HttpResponseRedirect(url)` | 302 vers une URL construite |
| `render(request, "x.html", ctx)` | template + contexte → `HttpResponse` |

## URL et `reverse`

```python
from django.urls import reverse, resolve

reverse("book-detail", kwargs={"pk": 2})   # '/livres/2/'
resolve("/livres/2/").func                  # la vue
```

Changer le motif ne casse que `urls.py`, parce que le reste du code cite le nom.
Deux routes qui portent le même nom ne lèvent rien : `reverse` rend la dernière
déclarée.

## Vues par classe

```python
from django.views import View


class BookDetail(View):
    def get(self, request, pk):
        return HttpResponse(pk)
```

`as_view()` dispatche sur la méthode qui porte le nom du verbe, en minuscules :
un `post()` absent donne un 405, ce qui est la bonne façon de refuser un verbe.

| Fonction | Classe |
|---|---|
| `@require_POST` | une méthode `post()` |
| `@login_required` | `LoginRequiredMixin` |
| `if request.method != "POST": return HttpResponse(status=405)` | pas de méthode = 405 |

## Erreurs

| Situation | Réponse |
|---|---|
| objet absent, `get_object_or_404` | `Http404` → 404 |
| objet absent, `get()` non attrapé | 500 |
| verbe refusé | 405 |
| jeton CSRF absent sur un `POST` | 403 |
| exception non attrapée | 500 (500.html si `DEBUG=False`) |

`Http404` est une exception, pas un retour : c'est Django qui la traduit en page,
et c'est pour cela qu'elle remonte dans un test ou un drill.
