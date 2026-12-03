# Maps

Une map est une table de hachage : des clés d'un type comparable vers des
valeurs de n'importe quel type. Elle se lit sans test, mais elle cache trois
pièges : la map `nil`, la valeur zéro des clés absentes, et l'ordre de parcours.

## Créer, lire, écrire

```go
var m map[string]int         // nil : lecture OK, écriture = panic
m = make(map[string]int)     // vide, utilisable
m = make(map[string]int, 64) // avec une capacité estimée (pas une limite)
m := map[string]int{"a": 1}  // littéral
m := map[string]int{}        // littéral vide : allouée, donc utilisable
```

| Expression | Résultat |
|---|---|
| `m["a"]` sur une clé absente | la valeur zéro du type (`0`, `""`, `nil`) |
| `v, ok := m["a"]` | `v` = valeur (ou zéro), `ok` = présence |
| `delete(m, "a")` | retire la clé, sans erreur si elle est absente |
| `len(m)` | nombre de clés présentes |
| `m == nil` | compare la référence, pas le contenu |
| `m1 == m2` | erreur de compilation : une map n'est pas comparable |

`m["absent"]` ne panique jamais, mais ne distingue pas « absent » de « présent à
zéro » : `v, ok` est la seule forme qui répond à la question.

## La map `nil`

```go
var m map[string]int
len(m)        // 0
m["x"]        // 0, sans panique
for k := range m {} // aucun tour
delete(m, "x")      // sans effet
m["x"] = 1          // panic: assignment to entry in nil map
```

Une map `nil` est utilisable en lecture, vide en écriture. C'est la raison pour
laquelle une fonction qui remplit une map doit `make` la sienne, ou refuser un
argument `nil`.

## Référence, pas valeur

```go
func add(m map[string]int) { m["new"] = 1 }

m := map[string]int{"a": 1}
copyOfM := m        // même table : les deux noms la désignent
copyOfM["b"] = 2    // m["b"] vaut 2 aussi
add(m)              // m contient "new"
```

Copier une map copie le pointeur vers sa structure interne. Pour une vraie
copie, il faut la refaire clé par clé (ou `maps.Clone` en Go 1.21+).

## Clés et valeurs

- Clé : tout type **comparable** — chaînes, nombres, booléens, pointeurs,
  structs de champs comparables, tableaux. Pas de slice, de map ni de fonction.
- Valeur : n'importe quel type, `struct` et pointeur compris.
- Une valeur de map n'est **pas adressable** : `m["a"].Count++` ne compile pas.
  Il faut relire, modifier, réécrire, ou stocker un pointeur.

```go
type Stats struct{ Count int }
m := map[string]*Stats{"a": {}}
m["a"].Count++    // OK : la valeur est un pointeur, donc adressable

m2 := map[string]Stats{"b": {}}
m2["b"].Count++   // erreur : cannot assign to struct field in map
s := m2["b"]
s.Count++
m2["b"] = s       // la version qui compile
```

## Parcours

```go
for key, value := range m { … }  // ordre aléatoire, différent à chaque exécution
for key := range m { … }
for range m { … }                // les clés seulement, sans les nommer
```

L'ordre est brouillé exprès par le runtime. Pour un affichage stable, collecter
les clés et `sort.Strings` (voir l'ordre trié de `fmt`, plus bas).

```go
keys := make([]string, 0, len(m))
for k := range m { keys = append(keys, k) }
sort.Strings(keys)
```

Supprimer pendant un `range` est défini : la clé courante peut être supprimée,
une clé pas encore atteinte le reste, une clé ajoutée peut être sautée ou
visitée. `for k := range m { delete(m, k) }` vide bien la map.

## Affichage : `fmt` trie les clés

```go
fmt.Println(map[string]int{"b": 2, "a": 1})   // map[a:1 b:2]
fmt.Println(map[int]string{10: "x", 9: "y"})  // map[9:y 10:x]
```

`fmt` trie les clés depuis Go 1.12, pour l'affichage seulement. Le parcours,
lui, reste aléatoire : ne jamais déduire l'ordre d'itération de celui de
`Println`.

## Concurrence

Une map n'est pas sûre en écriture simultanée : deux goroutines qui écrivent
font `fatal error: concurrent map writes`, que `recover` ne rattrape pas.

```go
var mu sync.Mutex
mu.Lock()
m[key] = value
mu.Unlock()

// ou, pour un cache à accès concurrent :
var cache sync.Map   // Load, Store, Delete, LoadOrStore, Range
```

Le verrou doit couvrir chaque lecture aussi bien que chaque écriture, et
`sync.Map` convient quand les clés sont écrites une fois puis lues beaucoup.

## Idiomes

```go
m[key]++                    // compter : la clé absente vaut 0
if _, ok := m[key]; !ok {   // tester avant d'écrire
	m[key] = newValue
}
for _, v := range m { … }   // si la clé ne sert pas
delete(m, key)              // retirer, idempotent
```

`m[key]++` et `m[key] += x` fonctionnent sur une clé absente, et sur une map
`nil`… ils paniquent tous les deux : c'est l'écriture qui exige une map
allouée.
