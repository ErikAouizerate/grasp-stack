# JSON API and DRF

Django REST Framework is not in the sandbox: the practice ground runs Django, and
this cheatsheet as well as the quiz cover DRF. The drills work on the layer DRF wraps
— `JsonResponse`, reading `request.body`, status codes — because that layer
decides the body and the code when a serializer is wrong.

## Without DRF: the Django layer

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

| Need | Django alone | DRF |
|---|---|---|
| validate input | `json.loads` + `if` | `serializer.is_valid()` |
| render an error | `JsonResponse({…}, status=400)` | `ValidationError` → 400 automatically |
| pick the format | `JsonResponse` | renderer negotiated from `Accept` |
| paginate | slice + `count()` | `PageNumberPagination` |

## Serializers

```python
from rest_framework import serializers


class BookSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.name", read_only=True)

    class Meta:
        model = Book
        fields = ["id", "title", "pages", "author_name"]
        read_only_fields = ["id"]
```

| Spelling | Effect |
|---|---|
| `fields = [...]` | mandatory (otherwise `AssertionError`) |
| `read_only=True` | ignored on input, present in the output |
| `write_only=True` | accepted on input, absent from the output |
| `source="author.name"` | reads another attribute |
| `SerializerMethodField` | read-only, through `get_<name>` |
| `many=True` | a list of objects |

```python
serializer = BookSerializer(data=request.data)
serializer.is_valid(raise_exception=True)   # ValidationError → 400
serializer.validated_data                   # the cleaned dict
serializer.save(author=request.user)        # kwargs merged into validated_data
```

`validated_data` only exists after validation; `data` is the output
representation. A partial `PATCH` requires `partial=True`, otherwise the missing
required fields are in error. A nested write is refused by default
(`raise_errors_on_nested_writes`): the field is marked `read_only=True`, or
`create()`/`update()` writes the nested objects itself.

## Views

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

| Piece | Role |
|---|---|
| `APIView` | dispatch on the verb, `Response` |
| `ModelViewSet` | `list`, `create`, `retrieve`, `update`, `destroy` |
| `DefaultRouter` | those routes, plus `/{pk}/{action}/` |
| `@api_view(["GET"])` | declared verbs: the others get 405 |
| `permission_classes` | `AllowAny` by default, change it |

`Response` keeps Python data: the renderer negotiated from the `Accept` header is
what serialises, hence a JSON or HTML body depending on the client.

## Permissions and pagination

```python
REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}
```

A paginated page arrives as `{"count": …, "next": …, "previous": …,
"results": […]}`: the client reads `results`, not the root.

## Status codes

| Situation | Code |
|---|---|
| successful creation | 201 |
| invalid input | 400 |
| not authenticated | 401 |
| authenticated without rights | 403 |
| missing object | 404 |
| refused verb | 405 |
| accepted action, no body | 202 / 204 |

A 400 says the input is wrong, a 405 says the route’s contract does not plan that
verb: neither is a 500, and confusing the two makes an API impossible to debug.
