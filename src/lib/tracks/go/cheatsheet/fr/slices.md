# Slices

Un slice n’est pas un tableau : c’est un **en-tête** de trois champs — un
pointeur vers un tableau, une longueur, une capacité. Tout ce qui surprend vient
de là : l’en-tête se copie, le tableau se partage.

```go
ptr *T  // le premier élément, dans un tableau alloué ailleurs
len int // ce que tu vois, ce que `range` parcourt
cap int // ce qui tient dans ce tableau à partir du début du slice
```

| Expression | `len` | `cap` | Pourquoi |
|---|---|---|---|
| `var s []int` | 0 | 0 | slice `nil`, aucun tableau |
| `[]int{}` | 0 | 0 | tableau valide, longueur 0 |
| `make([]int, 2)` | 2 | 2 | longueur puis capacité, égales par défaut |
| `make([]int, 2, 4)` | 2 | 4 | deux zéros, deux places libres |

## `nil` contre vide

```go
var a []int       // nil : aucun tableau
b := []int{}      // vide : tableau valide, longueur 0

a == nil          // true
b == nil          // false
a = append(a, 1)  // légal : append alloue le tableau
```

Un slice `nil` s’utilise : `len`, `cap`, `range`, `append` et `copy` l’acceptent
sans paniquer, et les deux s’affichent `[]`. Ce qui panique, c’est un indice qui
n’existe pas ; ce qui diffère, c’est la comparaison — et le JSON, qui écrit
`null` pour l’un et `[]` pour l’autre.

## `make` et les littéraux

```go
s := make([]int, 3)      // [0 0 0]  len 3, cap 3
s = make([]int, 0, 3)    // []       len 0, cap 3
s = []int{1, 2, 3}       // [1 2 3]  len 3, cap 3
```

`make([]int, 3)` alloue **et** remplit de zéros : `append` ajoute après eux. Pour
une matrice, chaque ligne se déclare à part.

## Découper

`xs[a:b]` prend de `a` inclus à `b` exclu ; une borne manquante vaut `0` ou
`len(xs)`. Découper ne copie rien.

```go
a := []int{1, 2, 3, 4}
a[:]     // [1 2 3 4]  len 4 cap 4
a[1:]    //   [2 3 4]  len 3 cap 3
a[:2]    // [1 2]      len 2 cap 4
a[1:3]   //   [2 3]    len 2 cap 3
```

La capacité d’une découpe va de son premier élément à la fin du tableau du
parent : `a[1:3]` garde `a[1]`, `a[2]` **et** `a[3]` en réserve, d’où `cap 3`.

| Expression | Résultat | Pourquoi |
|---|---|---|
| `a[3]` avec `len 2`, `cap 4` | panique `index out of range [3] with length 2` | l’indice est borné par la longueur |
| `a[:5]` avec `cap 4` | panique `slice bounds out of range [:5] with capacity 4` | la capacité est la borne dure |
| `a[:4]` avec `len 2`, `cap 4` | `[0 0 0 0]` | découper jusqu’à la capacité est légal |
| `a[-1:]` ou `i := -1; a[i:]` | erreur de compilation, panique si l’indice est une variable | un indice négatif ne découpe rien |

## La forme à trois indices

`xs[a:b:c]` fixe la longueur à `b-a` et la capacité à `c-a`, sans dépasser la
capacité du parent.

```go
a := []int{1, 2, 3, 4}
c := a[1:3:3]   // [2 3]  len 2 cap 2 → append alloue un nouveau tableau
c = append(c, 9) // c vaut [2 3 9], a reste [1 2 3 4]

a = []int{1, 2, 3, 4}
b := a[1:3]     // [2 3]  len 2 cap 3 → append écrit dans a[3]
b = append(b, 9) // a devient [1 2 3 9]
```

C’est la seule façon de promettre à un appelant que son `append` ne piétinera pas
ton tableau : `xs[:len(xs):len(xs)]` rend une capacité égale à la longueur.

## `append` : place libre ou nouveau tableau

`append` écrit dans le tableau existant s’il reste de la place, sinon il alloue,
recopie et renvoie un nouvel en-tête. Il ne modifie jamais l’en-tête reçu.

```go
a := []int{1, 2}     // cap 2
b := append(a, 3)    // cap pleine : nouveau tableau
b[0] = 9             // a reste [1 2]

var n []int
n = append(n, 1)     // légal : append alloue
_ = append(n, 2)     // perdu : le résultat n’est pas réaffecté
```

| Situation | Effet | Pourquoi |
|---|---|---|
| `cap(s) > len(s)` | écrit dans le tableau partagé | la place existe |
| `cap(s) == len(s)` | alloue, recopie, renvoie un nouvel en-tête | aucune place |
| `s = append(s, v...)` | une réaffectation par appel | l’en-tête est renvoyé, pas modifié |
| `append(s)` sur `nil` | renvoie `nil` | rien à ajouter |

La capacité après croissance est un choix du runtime — au moins la longueur
demandée — et n’est pas un contrat : ne lis jamais `cap(...)` après un `append`
qui a dû grandir.

## `copy`

`copy(dst, src)` recopie `min(len(dst), len(src))` éléments et renvoie ce
nombre ; la capacité ne compte pas.

```go
dst := make([]int, 2)
fmt.Println(copy(dst, []int{1, 2, 3}), dst) // 2 [1 2]

bad := make([]int, 0, 3)
fmt.Println(copy(bad, []int{1, 2, 3})) // 0 : la longueur est nulle

a := []int{1, 2, 3, 4}
copy(a[1:], a[2:]) // [1 3 4 4], recouvrement géré
```

Pour copier un slice entier : `out := make([]int, len(xs)); copy(out, xs)`, ou
`append([]int(nil), xs...)` — le tableau est neuf dans les deux cas.

## Idiomes

```go
// retirer l’élément i, sans allouer
xs = append(xs[:i], xs[i+1:]...)

// vider sans libérer le tableau
xs = xs[:0]

// filtrer en réutilisant le tableau
keep := xs[:0]
for _, v := range xs {
    if v%2 == 0 {
        keep = append(keep, v)
    }
}
```

Le filtre réécrit `xs` par le début : `keep` et `xs` partagent le tableau, donc
les valeurs écartées sont écrasées au passage. Si l’appelant doit garder `xs`
intact, alloue une destination.

## Passé par valeur, partagé pour de vrai

Un slice est passé par valeur : la fonction reçoit une copie de l’en-tête.

```go
func grow(s []int) { s = append(s, 1) }
func set(s []int)  { s[0] = 9 }

s := make([]int, 1, 2)
grow(s)   // len(s) reste 1 : `append` a réassigné la copie
set(s)    // s[0] vaut 9 : le tableau, lui, n’a pas été copié
```

Réaffecter le paramètre (`s = append(s, ...)`, `s = s[1:]`) ne se voit donc pas
chez l’appelant — la fonction doit **renvoyer** le slice — alors qu’écrire un
élément se voit toujours, les deux en-têtes pointant le même tableau.
