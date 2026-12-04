# API JSON et DRF

Django REST Framework n'est pas dans la sandbox : le bac à sable exécute Django,
et cette cheatsheet comme le QCM traitent DRF. Les drills portent sur la couche que
DRF enveloppe — `JsonResponse`, lecture de `request.body`, codes de statut — parce
que c'est elle qui décide du corps et du code quand un sérialiseur est faux.

## Sans DRF : la couche Django

```python
def create(request):
    if request.method != "POST":
        return JsonResponse({"error": "method"}, status=405)
    try:
        payload = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"error": "json"}, status=400)
    if "title" not in payload:
        return JsonResponse({"error": "title"}, status=400)
    return JsonResponse({"title": payload["title"]}, status=201)
```

| Besoin | Django seul | DRF |
|---|---|---|
| valider une entrée | `json.loads` + `if` | `serializer.is_valid()` |
| rendre une erreur | `JsonResponse({…}, status=400)` | `ValidationError` → 400 automatique |
| choisir le format | `JsonResponse` | renderer négocié par `Accept` |
| paginer | slice + `count()` | `PageNumberPagination` |

## Sérialiseurs

```python
from rest_framework import serializers


class BookSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.name", read_only=True)

    class Meta:
        model = Book
        fields = ["id", "title", "pages", "author_name"]
        read_only_fields = ["id"]
```

| Écriture | Effet |
|---|---|
| `fields = [...]` | obligatoire (sinon `AssertionError`) |
| `read_only=True` | ignoré en entrée, présent en sortie |
| `write_only=True` | accepté en entrée, absent en sortie |
| `source="author.name"` | lit un autre attribut |
| `SerializerMethodField` | lecture seule, via `get_<nom>` |
| `many=True` | une liste d'objets |

```python
serializer = BookSerializer(data=request.data)
serializer.is_valid(raise_exception=True)   # ValidationError → 400
serializer.validated_data                   # le dict nettoyé
serializer.save(author=request.user)        # kwargs fusionnés dans validated_data
```

`validated_data` n'existe qu'après validation ; `data` est la représentation de
sortie. Un `PATCH` partiel exige `partial=True`, sinon les champs requis manquants
sont en erreur. Une écriture imbriquée est refusée par défaut
(`raise_errors_on_nested_writes`) : le champ se marque `read_only=True`, ou
`create()`/`update()` écrit lui-même les objets imbriqués.

## Vues

```python
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response


class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    @action(detail=True, methods=["post"])
    def favorite(self, request, pk=None):
        return Response({"ok": True}, status=status.HTTP_202_ACCEPTED)
```

| Pièce | Rôle |
|---|---|
| `APIView` | dispatch par verbe, `Response` |
| `ModelViewSet` | `list`, `create`, `retrieve`, `update`, `destroy` |
| `DefaultRouter` | les routes ci-dessus, plus `/{pk}/{action}/` |
| `@api_view(["GET"])` | verbes déclarés : les autres reçoivent 405 |
| `permission_classes` | `AllowAny` par défaut, à changer |

`Response` garde des données Python : c'est le renderer négocié par l'en-tête
`Accept` qui sérialise, d'où un corps JSON ou HTML selon le client.

## Permissions et pagination

```python
REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}
```

Une page paginée arrive sous la forme `{"count": …, "next": …, "previous": …,
"results": […]}` : le client lit `results`, pas la racine.

## Codes de statut

| Situation | Code |
|---|---|
| création réussie | 201 |
| entrée invalide | 400 |
| non authentifié | 401 |
| authentifié sans droit | 403 |
| objet absent | 404 |
| verbe refusé | 405 |
| action acceptée, sans corps | 202 / 204 |

Un 400 dit que l'entrée est fausse, un 405 que le contrat de la route ne prévoit
pas ce verbe : aucun des deux n'est un 500, et confondre les deux rend une API
impossible à déboguer.
