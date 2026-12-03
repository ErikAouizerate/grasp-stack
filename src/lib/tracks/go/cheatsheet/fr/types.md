# Types et valeurs zéro

Go ne convertit pas à ta place. Un type se choisit, se convertit explicitement,
et chaque type a une valeur par défaut : la valeur zéro.

## Les types de base

| Type | Taille | Valeur zéro | Plage ou remarque |
|---|---|---|---|
| `int` | 64 bits sur arm64 | `0` | dépend de la plateforme, comme `uint` |
| `int8` … `int64` | 1 à 8 octets | `0` | se replient en silence au dépassement |
| `uint8` = `byte` | 1 octet | `0` | s’affiche comme un nombre |
| `int32` = `rune` | 4 octets | `0` | un point de code Unicode, s’affiche comme un nombre |
| `float64` | 8 octets | `0` | binaire : `a + b == c` y est presque toujours faux |
| `string` | 16 octets | `""` | immuable, `len` compte les **octets** |
| `bool` | 1 octet | `false` | pas de conversion depuis un entier |
| `[]T`, `map`, `func`, `chan`, `*T`, `interface` | — | `nil` | `nil` n’est pas une chaîne vide |

Aucun type de base n’est `nil` : `var x int` vaut `0`, `var s string` vaut `""`.
Seuls les types composites, les pointeurs, les fonctions, les canaux et les
interfaces ont `nil` pour valeur zéro.

## Pas de conversion implicite

```go
var i int = 1
var f float64 = 2.5
f = i          // erreur : cannot use i (variable of type int) as float64 value
i = int(f)     // 2    — tronque, n'arrondit pas
f = float64(i) // 1

var b byte = 'a' // 97
string(b)        // "a"
b + 1            // 98, toujours un byte

var r rune = 'é'
len(string(r))   // 2 — le caractère est encodé en UTF-8 sur deux octets
```

| Expression | Résultat | Pourquoi |
|---|---|---|
| `var f float64 = 9.99; int(f)` | `9` | troncature vers zéro |
| `var f float64 = -9.99; int(f)` | `-9` | troncature vers zéro, pas vers `-Inf` |
| `int(9.99)` | erreur de compilation | `9.99` est une constante : la conversion doit être exacte |
| `7 / 2` | `3` | deux entiers : division entière |
| `7.0 / 2` | `3.5` | un flottant suffit |
| `7 % 2` | `1` | `%` n’existe pas pour les flottants |
| `float64(1) / 3 * 3` | `1` | division flottante |
| `1 / 3 * 3.0` | `0` | `1 / 3` est évalué entier d’abord |

## Constantes non typées

Une constante déclarée sans type n’a pas de type : elle prend celui du contexte,
et elle est refusée si la conversion perd de l’information.

```go
const a = 3          // non typée
var f float64 = a    // 3, sans conversion explicite
var i int = a        // 3
var j int = 1.5      // erreur : 1.5 n'est pas entier
var k int8 = 200     // erreur : 200 dépasse int8
const big = 1 << 62  // précision arbitraire tant qu'elle reste constante
fmt.Println(big * 4) // erreur : la constante 2^64 dépasse int
var u uint64 = big * 4 // OK : elle tient dans uint64
```

Le message d’erreur arrive à la compilation, jamais à l’exécution : c’est le
compilateur qui mesure la constante, pas le processeur.

## Dépassement d’entier

```go
var b int8 = 127
b++                 // -128, sans erreur ni avertissement
var u uint8 = 0
u--                 // 255
var pc int32 = 1<<31 - 1
pc++                // -2147483648
```

Les entiers se replient (complément à deux), en silence : le seul dépassement
signalé est celui d’une **constante** à la compilation. Pour un calcul dont le
résultat peut sortir de la plage, calculer dans un type plus large et comparer
avant de convertir.

## `%` et les nombres négatifs

```go
-7 / 2   // -3  — troncature vers zéro
-7 % 2   // -1  — le reste garde le signe du dividende
7 / -2   // -3
7 % -2   // 1
```

Le reste n’est pas toujours positif : `-7 % 2` vaut `-1`. Pour un modulo
toujours positif (index circulaire, `hash % n`) : `((n % m) + m) % m`.

## Flottants

```go
a, b := 0.1, 0.2 // deux variables float64
a + b            // 0.30000000000000004
a + b == 0.3     // false
0.1 + 0.2        // 0.3 : deux constantes, arithmétique exacte
0.1 + 0.2 == 0.3 // true, pour la même raison
math.Abs(a-b) < 1e-9 // la comparaison correcte

math.Round(2.5)  // 3 — les demi-entiers s'éloignent de zéro
math.Round(-2.5) // -3
math.Trunc(-2.5) // -2
math.Floor(-2.5) // -3
math.Ceil(-2.5)  // -2
math.NaN()       // NaN, et NaN != NaN
uint8(300.0)     // erreur de compilation : constante hors plage
var x float64 = 3e9
int(x)           // 3000000000 — à l'exécution, pas de vérification
```

Les conversions de constantes sont vérifiées à la compilation ; les mêmes
conversions sur des **variables** ne le sont pas, et une valeur hors plage donne
un résultat défini par l’implémentation.

## `any`, `nil` et le type dynamique

```go
var x any = 42
x == 42          // true : même type dynamique, même valeur
var p *int
p == nil         // true
var e error = nil
e == nil         // true

var i int = 0
any(i) == nil    // false : l'interface porte le type int
var s []int      // nil slice
len(s)           // 0, pas de panique
s = append(s, 1) // OK : append crée le tableau
```

Une variable `any` n’est `nil` que si elle ne porte **ni type ni valeur** : dès
qu’elle contient un zéro typé (`int(0)`, un pointeur `nil`), la comparaison à
`nil` est fausse. C’est le piège que la page « Interfaces » détaille.
