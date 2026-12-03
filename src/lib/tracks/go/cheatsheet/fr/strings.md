# Chaînes, runes, octets

Une chaîne Go est une suite d’octets **immuable**, presque toujours de l’UTF-8.
`len` compte des octets, `range` décode des runes : tout le reste du thème
découle de cette unique phrase.

## Trois types pour un même caractère

| Type | Défini comme | Ce que c’est | Valeur zéro |
|---|---|---|---|
| `byte` | `uint8` | un octet brut, s’affiche comme un nombre | `0` |
| `rune` | `int32` | un point de code Unicode, s’affiche comme un nombre | `0` |
| `string` | en-tête `{pointeur, longueur}` | des octets immuables, en lecture seule | `""` |

```go
var b byte = 'a'   // 97
var r rune = 'é'   // 233
'é'                // littéral rune  (guillemets simples)
"é"                // chaîne : deux octets en UTF-8
`é`                // chaîne brute, sans échappement
fmt.Println('é')   // 233 — une rune s'affiche comme un nombre
fmt.Printf("%c", 'é') // é — %c pour le caractère
```

Une chaîne n’est pas une `[]rune` : la conversion `[]rune(s)` copie et décode,
`string(runes)` encode et recopie. Aucune des deux n’est gratuite.

## `len` compte des octets

| Expression | Résultat | Pourquoi |
|---|---|---|
| `len("héllo")` | `6` | `é` occupe deux octets en UTF-8 |
| `utf8.RuneCountInString("héllo")` | `5` | nombre de runes décodées |
| `len([]rune("héllo"))` | `5` | décodage puis comptage |
| `"héllo"[0]` | `104` | l’indice rend un `byte`, affiché comme un nombre |
| `"héllo"[1]` | `195` | premier des deux octets de `é` |
| `"héllo"[1:3]` | `"é"` | deux octets, un caractère : la découpe tombe juste |
| `"héllo"[:3]` | `"hé"` | trois octets ne font pas trois caractères |
| `utf8.ValidString("héllo"[1:2])` | `false` | un octet isolé ne forme pas un caractère |
| `strings.Index("héllo", "l")` | `3` | l’indice rendu est en octets, lui aussi |
| `utf8.RuneLen('é')` | `2` | taille UTF-8 d’un point de code |

Chercher une sous-chaîne donne un indice d’octet : `s[strings.Index(s, "l"):]`
reste sûr, mais couper à `i+1` au milieu d’une rune non.

## `range` décode, l’indice reste en octets

```go
for i, r := range "héllo" {
    fmt.Println(i, r)
}
// 0 104
// 1 233
// 3 108
// 4 108
// 5 111
```

`i` saute de 1 à 3 : `é` occupe les octets 1 et 2. Un `for i := 0; i < len(s); i++`
avance d’un **octet** par tour et donne `195` puis `169` pour un seul caractère.
Un octet invalide ne fait pas échouer `range` : il rend `U+FFFD`
(`utf8.RuneError`, 65533) et continue.

```go
for _, r := range "\xc3" { fmt.Println(r) } // 65533
```

## Immutabilité

```go
s := "abc"
s[0] = 'z'   // erreur de compilation : cannot assign to s[0]
s += "!"     // OK, mais c'est une nouvelle chaîne rangée dans s
t := s       // copie de l'en-tête : t et s sont deux chaînes distinctes
```

| Conversion | Effet | Remarque |
|---|---|---|
| `[]byte(s)` | copie des octets | modifier la tranche ne touche pas `s` |
| `string(b)` | copie sous forme de chaîne | ne partage pas le tableau |
| `[]rune(s)` | copie décodée | une case par caractère |
| `string(rs)` | encode en UTF-8 | longueur en octets, pas en runes |
| `string(42)` | `"*"` | un point de code, pas des chiffres |

Pour modifier une chaîne, on écrit dans une `[]byte` ou une `[]rune`, puis on
reconvertit : la chaîne d’origine n’est jamais touchée. Deux tranches de chaîne,
elles, partagent les mêmes octets : `a := s[:2]` garde `s` vivant en mémoire.

## Concaténer

| Forme | Coût | À utiliser quand |
|---|---|---|
| `a + b` | alloue et recopie les deux | deux ou trois morceaux, une fois |
| `s += x` en boucle | recopie tout à chaque tour, O(n²) | jamais dans une boucle |
| `strings.Builder` | un tampon, pas de recopie | boucle, taille inconnue |
| `strings.Join(xs, sep)` | une allocation | la tranche est déjà là |
| `fmt.Sprintf` | réflexion et `any` | du texte lisible, pas une boucle chaude |

```go
var b strings.Builder
b.WriteString("hé")
b.WriteRune('l')
b.WriteByte('l')
b.WriteString("o")
fmt.Println(b.String()) // héllo
fmt.Println(b.Len())    // 6 — des octets, pas des runes
```

La valeur zéro d’un `strings.Builder` est utilisable : pas besoin de
`strings.NewBuilder`. Deux pièges :

- `Len()` compte des octets ;
- copier un `Builder` **après** une écriture casse son pointeur interne : la
  première écriture sur la copie panique (`strings: illegal use of non-zero
  Builder copied by value`). On le passe par pointeur, jamais par valeur.

`Reset()` vide le tampon pour le réutiliser ; `String()` rend la chaîne sans
recopier le tampon.

## Découper, nettoyer, chercher

| Expression | Résultat | Pourquoi |
|---|---|---|
| `strings.TrimPrefix("go-go", "go-")` | `"go"` | le préfixe part une fois, en tête seulement |
| `strings.TrimSuffix("a-b-", "-")` | `"a-b"` | même règle, à la fin |
| `strings.Trim("go-go", "go-")` | `""` | un **jeu** de caractères, des deux côtés |
| `strings.TrimSpace("\u00a0a\u00a0")` | `"a"` | les espaces Unicode, pas seulement `" "` |
| `strings.Split("a,,b", ",")` | 3 champs | les champs vides sont gardés |
| `strings.Split("", ",")` | 1 champ vide | jamais 0 |
| `strings.Fields("  a  b ")` | 2 champs | découpe sur les espaces consécutifs |
| `strings.Replace("a-b-c", "-", "+", 1)` | `"a+b-c"` | le quatrième argument est obligatoire |
| `strings.Repeat("ab", 2)` | `"abab"` | `panic` si le compte est négatif |
| `strings.ToUpper("héllo")` | `"HÉLLO"` | Unicode, pas ASCII |
| `strings.ToUpper("straße")` | `"STRAßE"` | une rune reste une rune : pas de `ß` → `SS` |
| `strings.Contains("héllo", "ll")` | `true` | comparaison d’octets, pas de normalisation |

`TrimPrefix` sur une chaîne qui ne commence pas par le préfixe rend la chaîne
telle quelle, sans erreur : c’est une opération sûre, pas un découpage.

## `strconv` : nombre et texte

| Expression | Résultat | Remarque |
|---|---|---|
| `strconv.Itoa(42)` | `"42"` | la conversion int → chiffres |
| `string(42)` | `"*"` | un point de code, jamais des chiffres |
| `fmt.Sprint(42)` | `"42"` | passe par `any`, plus lourd |
| `strconv.Atoi("007")` | `7`, pas d’erreur | les zéros de tête sont acceptés |
| `strconv.Atoi(" 7")` | `0` et une erreur | ni espace, ni signe collé, ni préfixe |
| `strconv.Atoi("0x10")` | `0` et une erreur | `Atoi` est en base 10 uniquement |
| `strconv.ParseInt("0x10", 0, 64)` | `16` | base `0` : le préfixe décide |
| `strconv.FormatInt(255, 16)` | `"ff"` | base choisie, chiffres hexadécimaux |

En cas d’échec, les fonctions de `strconv` rendent la valeur zéro **et** une
erreur : elles ne corrigent jamais l’entrée. `fmt.Println(n, err != nil)` sur
`Atoi(" 7")` affiche `0 true`.
