# Erreurs et panic

Une erreur en Go n’est pas une exception : c’est une valeur, qui se rend, se compare,
s’enveloppe et s’inspecte. `panic` est l’autre mécanisme, réservé aux états impossibles.

## `error` est une interface

`error` tient en une méthode : `Error() string`. Toute valeur qui l’a est une erreur :
`errors.New`, un type à toi, un pointeur. Rien d’autre n’est exigé, donc rien n’est garanti
non plus.

| Expression | Résultat | Pourquoi |
|---|---|---|
| `var err error; fmt.Println(err)` | `<nil>` | interface nulle : rien à formater |
| `errors.New("boom") == errors.New("boom")` | `false` | deux pointeurs distincts, même texte |
| `err != nil` | le test juste | toute erreur non nulle est une erreur |

## Erreurs sentinelles

Une sentinelle est une erreur exportée, une par condition, déclarée une fois au niveau du
paquet.

```go
var ErrNotFound = errors.New("not found")

if err := Find(1); err == ErrNotFound { /* renvoyée telle quelle */ }
```

`errors.New("not found")` écrit dans une fonction est une **autre** erreur, même texte : la
comparaison est une comparaison d’identité, pas de message.

| Expression | Résultat | Pourquoi |
|---|---|---|
| `errors.Is(ErrNotFound, ErrNotFound)` | `true` | même valeur |
| `errors.Is(errors.New("not found"), ErrNotFound)` | `false` | identité, pas texte |
| `err == ErrNotFound` | `true` seulement sans enveloppe | `==` ne descend pas |

## Envelopper avec `%w`

```go
err := fmt.Errorf("db: %w", ErrNotFound)

err.Error()                 // "db: not found"
errors.Is(err, ErrNotFound) // true
errors.Unwrap(err)          // ErrNotFound
```

Seul `%w` garde l’erreur d’origine. `%v`, `%s` et `%+v` écrivent exactement le même message
mais ne laissent aucune méthode `Unwrap` derrière eux.

| Verbe | Message | Chaîne |
|---|---|---|
| `%w` | `db: not found` | garde l’erreur |
| `%v` | `db: not found` | perdue |
| `%s` | `db: not found` | perdue |
| `%+v` | `db: not found` | perdue |

```go
inner := fmt.Errorf("db: %w", ErrNotFound)
outer := fmt.Errorf("api: %w", inner) // "api: db: not found"
errors.Unwrap(outer)                  // inner, une seule couche
errors.Is(outer, ErrNotFound)         // true, toutes les couches

two := fmt.Errorf("%w / %w", io.EOF, ErrNotFound) // Go 1.20 et après
errors.Is(two, ErrNotFound)                       // true
errors.Unwrap(two)                                // nil : Unwrap() []error

joined := errors.Join(io.EOF, ErrNotFound)
joined.Error()                 // "EOF\nnot found"
errors.Is(joined, ErrNotFound) // true
```

Un `nil` en opérande n’est pas enveloppable : `fmt.Errorf("%w", nil)` rend une erreur **non
nulle** dont le message est `%!w(<nil>)`. Un opérande qui n’est pas une erreur donne
`%!w(string=boom)` et aucune chaîne.

## `errors.Is` : la comparaison qui descend

| Appel | Résultat | Pourquoi |
|---|---|---|
| `errors.Is(fmt.Errorf("db: %w", ErrNotFound), ErrNotFound)` | `true` | descend chaque `Unwrap` |
| `fmt.Errorf("db: %w", ErrNotFound) == ErrNotFound` | `false` | `==` s’arrête à l’enveloppe |
| `errors.Is(fmt.Errorf("db: %v", ErrNotFound), ErrNotFound)` | `false` | rien à descendre |
| `errors.Is(nil, nil)` | `true` | commence par `err == target` |
| `errors.Is(nil, ErrNotFound)` | `false` | pas de chaîne |

Règle : `==` seulement quand l’erreur est renvoyée sans enveloppe, `errors.Is` dès qu’une
couche peut exister.

## `errors.As` : sortir la valeur typée

```go
type PathError struct{ Path string }

func (e *PathError) Error() string { return "cannot read " + e.Path }

err := fmt.Errorf("load: %w", &PathError{"/etc/passwd"})

_, ok := err.(*PathError) // false : l'assertion ne voit que l'enveloppe

var pe *PathError
if errors.As(err, &pe) {
	fmt.Println(pe.Path) // /etc/passwd
}
```

La cible est toujours l’**adresse** de la variable, jamais la variable : `errors.As(err, cible)`
panique (`errors: target must be a non-nil pointer`). Et `As` affecte, il ne convertit pas :
`PathError` porte sa méthode `Error` sur le pointeur, `ValErr` sur la valeur.

| Chaîne contient | Cible | Résultat |
|---|---|---|
| `*PathError` | `var pe *PathError` | `true`, `pe` rempli |
| `ValErr{}` | `var v ValErr` | `true` |
| `ValErr{}` | `var v *ValErr` | `false` : pas de conversion |
| n’importe quoi | `cible` sans `&` | panique |

## Le `nil` typé

```go
type MyErr struct{}

func (e *MyErr) Error() string { return "mine" }

func fail() error {
	var p *MyErr
	return p // interface non nulle : type *MyErr, valeur nil
}

fail() == nil       // false
fail().Error()      // "mine"
fmt.Println(fail()) // mine
```

| Expression | Résultat | Pourquoi |
|---|---|---|
| `fail() == nil` | `false` | l’interface porte un type |
| `fmt.Println(fail())` | `mine` | `Println` appelle `Error` |
| `errors.Is(fail(), nil)` | `false` | aucune erreur nulle dans la chaîne |

Correction : rendre `nil` explicitement, `return nil` et non `return p`, quand il n’y a rien à
signaler.

## `panic` et `recover`

```go
defer func() {
	if r := recover(); r != nil {
		fmt.Println("panique:", r) // panique: boom
	}
}()
panic("boom")
```

| Situation | `recover()` rend | Suite |
|---|---|---|
| appelé directement par le déféré | la valeur du `panic` | le programme continue |
| appelé par une fonction intermédiaire | `nil` | la panique continue |
| hors d’un déféré | `nil` | la panique continue |
| dans une autre goroutine | rien | le programme meurt, code 2 |
| après `os.Exit(1)` | rien n’est exécuté | sortie immédiate |

`panic` dans une goroutine n’est rattrapé par personne : un `recover` posé dans `main` ne la
voit pas, le programme meurt avec la trace. `os.Exit` ne passe par aucun déféré, `recover`
compris. `panic(nil)` est rattrapable depuis Go 1.21 (`*runtime.PanicNilError`).

Dernier réflexe : rendre la sentinelle quand l’appelant doit décider, envelopper avec `%w`
quand tu ajoutes du contexte sans changer la décision, et laisser `panic` aux invariants
cassés.
