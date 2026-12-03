# Pièges

La syntaxe de Go se lit vite, et c’est le problème : `:=` déclare au lieu
d’écrire, `switch` sort tout seul, `range` recopie, la division jette le reste.

## `:=` déclare, `=` écrit

| Forme | Ce qu’elle fait | Ce qu’elle refuse |
|---|---|---|
| `x := 1` | déclare `x` dans le bloc courant | hors d’une fonction : erreur de syntaxe |
| `x = 1` | écrit dans un `x` déjà déclaré | `undefined: x` s’il n’existe pas |
| `n, err := f()` | déclare ce qui est neuf, écrit dans le reste | même bloc, `n` et `err` connus : `no new variables on left side of :=` |
| `total := total + i` dans un bloc | déclare un `total` neuf, mort avec le bloc | l’extérieur garde `0` |
| `if x := f(); x > 0` | `x` ne vit que dans le `if` et son `else` | `undefined: x` après le bloc |

L’erreur classique, dans une boucle : le `:=` crée un `err` par tour, donc le
`return` final rend toujours `nil`.

```go
var err error
for _, w := range words {
    n, err := strconv.Atoi(w) // ombrage : le err du dehors ne bouge pas
    if err != nil {
        continue
    }
    total += n
}
return total, err // nil, quoi qu'il arrive
```

La correction : `var n int` puis `n, err = strconv.Atoi(w)` écrit dans le `err` du dehors.

## `switch` sort tout seul

| Écriture | Comportement |
|---|---|
| fin d’un `case` | sortie du `switch` : aucun `break` à écrire |
| `fallthrough` | exécute le `case` suivant **sans tester sa valeur** |
| `break` dans un `case` | sort du `switch`, pas de la boucle qui l’entoure |
| `break outer` | sort de la boucle étiquetée `outer:` |
| `fallthrough` dans le dernier `case` | erreur de compilation : `cannot fallthrough final case in switch` |
| deux `case` de même valeur | erreur de compilation : `duplicate case 1` |

```go
x := 1
switch x {
case 1:
    fmt.Print(1) // 1 seul : rien ne tombe dans le case 2
case 2:
    fmt.Print(2)
}

switch x {
case 1:
    fmt.Print(1)
    fallthrough
case 2:
    fmt.Print(2) // 12 : le fallthrough ne teste pas x == 2
}

for i := 0; i < 3; i++ {
    switch i {
    case 1:
        break // sort du switch, pas de la boucle
    }
    fmt.Print(i) // 012
}
```

Un `switch` sans expression teste `true` : chaque `case` est une condition, aucun
n’est prioritaire, le premier vrai gagne.

```go
n := 150
switch {
case n > 0:
    fmt.Print(1) // 1 : cette condition est vraie avant n > 100
case n > 100:
    fmt.Print(2)
}
```

`default` peut se placer n’importe où, il ne sert que si aucun `case` ne matche.

## `range` recopie

| Boucle | Ce qui est copié | Conséquence |
|---|---|---|
| `for _, v := range xs` | chaque élément dans `v` | `v *= 2` ne touche pas `xs` |
| `for i := range xs` | rien | `xs[i] *= 2` écrit dans la slice |
| `for _, v := range a`, `a` un `[3]int` | le tableau entier, une fois, avant la boucle | une écriture dans `a` pendant la boucle n’est jamais vue |
| `for i := range 3` | — | `i` vaut 0, 1, 2 ; une seule variable, pas deux |
| depuis Go 1.22 | une variable par tour | `func() int { return i }` rend `0 1 2` |

```go
s := []int{1, 2}
for i, v := range s {
    if i == 0 {
        s[1] = 9
    }
    fmt.Print(v) // 19 : la slice partage son tableau
}

a := [2]int{1, 2}
for i, v := range a {
    if i == 0 {
        a[1] = 9
    }
    fmt.Print(v) // 12 : la copie du tableau date d'avant le premier tour
}
```

## Division entière

| Expression | Résultat | Pourquoi |
|---|---|---|
| `-7 / 2` | `-3` | troncature vers zéro |
| `-7 % 2` | `-1` | le reste garde le signe du dividende |
| `7 / -2` | `-3` | troncature vers zéro |
| `7 % -2` | `1` | signe du dividende |
| `1 / 0` | erreur de compilation : `invalid operation: division by zero` | les deux opérandes sont des constantes |
| `d := 0` puis `10 / d` | panique : `runtime error: integer divide by zero` | une variable échappe au compilateur |

Un modulo toujours positif s’écrit `((n % m) + m) % m`.

## `iota`

`iota` compte les **lignes** du bloc `const`, `_` compris, et repart à zéro par bloc.

```go
const (
    _  = iota             // 0 : compté même si la valeur est jetée
    KB = 1 << (10 * iota) // 1024
    MB                    // 1048576, l'expression est répétée telle quelle
)

const Fresh = iota // 0 : nouveau bloc, iota repart
```

## Chaînes : concaténer dans une boucle

Une chaîne est immuable : `s += w` alloue une chaîne neuve et recopie ce qui
précède. 20 000 tours de `s += "ab"` ont alloué ≈ 430 Mo ici, pour 40 000 octets
de résultat ; le même code avec un `Builder` alloue ≈ 40 Ko.

```go
s := ""
for _, w := range words {
    s += w // une allocation et une recopie par tour : quadratique
}

var b strings.Builder
for _, w := range words {
    b.WriteString(w) // un tampon, agrandi par doublement
}
s = b.String() // la chaîne n'est construite qu'une fois
```

## Ce que le compilateur refuse

| Déclaration | Verdict |
|---|---|
| variable locale jamais lue | erreur : `declared and not used` |
| import inutilisé | erreur : `"os" imported and not used` |
| étiquette jamais utilisée | erreur : `label outer defined and not used` |
| écriture dans une chaîne (`s[0] = 'x'`) | erreur : `cannot assign to s[0]` |
| paramètre jamais lu | accepté |
| variable ou type de paquet jamais lus | accepté |

`_ = x` marque `x` comme utilisé quand l’ignorer est volontaire.
