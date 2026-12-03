# defer et portée

`defer` repousse un appel à la sortie de la fonction. Trois questions décident du
résultat : **quand** les arguments sont évalués, **dans quel ordre** les appels
partent, et **quelle** variable ils lisent.

## Ce qui est évalué, et quand

```go
x := 1
defer fmt.Println(x)      // affiche 1 : l'argument est copié ici
x = 2

defer func() { fmt.Println(x) }()  // affiche 2 : la fermeture lit la variable
```

| Forme | Évalué à l’instruction `defer` | Évalué au retour |
|---|---|---|
| `defer f(a, b)` | la fonction, `a`, `b` | — |
| `defer obj.Method()` | `obj` (le récepteur) | l’appel |
| `defer func() { … }()` | la fonction anonyme | le corps |
| `defer func(x int) { … }(x)` | `x` copié | le corps, avec la copie |

Un `defer` sur une méthode fige le récepteur : réaffecter la variable ensuite ne
change pas l’objet qui sera utilisé.

## Ordre : une pile

```go
defer fmt.Println("un")
defer fmt.Println("deux")
defer fmt.Println("trois")
// affiche : trois, deux, un
```

Les `defer` s’empilent et s’exécutent en ordre inverse de déclaration. Dans une
boucle, tous les appels sont empilés jusqu’au retour de la fonction :

```go
for _, name := range names {
	defer cleanup(name)   // mille tours = mille appels en attente
}
```

## Portée : fonction, pas bloc

```go
func f() {
	if ready {
		defer unlock()   // s'exécute à la sortie de f, pas du if
	}
	// …
}
```

`defer` n’est pas lié à un bloc, à un `if` ni à une boucle. Pour une libération
liée à un bloc, la fonction anonyme appelée immédiatement est la seule manière :

```go
func body() {
	mu.Lock()
	defer mu.Unlock()
	// section critique
}
```

## Résultats nommés

```go
func double(n int) (out int) {
	defer func() { out *= 2 }()
	return n
}
double(3)   // 6 — le defer modifie la valeur renvoyée
```

Avec des résultats nommés, `return x` affecte `out` **puis** exécute les `defer` :
un `defer` peut donc changer ce que la fonction renvoie. C’est l’usage des
`defer` de télémétrie (durée, erreur, transaction).

```go
func read(path string) (data []byte, err error) {
	defer func() {
		if err != nil {
			err = fmt.Errorf("read %s: %w", path, err)
		}
	}()
	return os.ReadFile(path)
}
```

## Panique et recover

```go
func safe(call func()) (ok bool) {
	defer func() { ok = recover() == nil }()
	call()
	return true
}
```

- Une panique déroule la pile en exécutant les `defer` de chaque fonction
  traversée.
- `recover()` n’arrête le déroulement que s’il est appelé **directement** dans un
  `defer` de la fonction qui panique.
- `recover()` rend `nil` si aucune panique n’est en cours.
- Un `recover` dans une autre goroutine ne voit rien : chaque goroutine qui peut
  paniquer a besoin de son propre `defer`.

`os.Exit(1)` n’exécute aucun `defer` : le processus s’arrête, la pile ne se
déroule pas.

## Boucles et captures

```go
for i := 0; i < 3; i++ {
	defer func() { fmt.Print(i) }()   // 210 depuis Go 1.22
}
```

Depuis Go 1.22, la variable d’une boucle `for` (comme celle d’un `range`) est
recréée à chaque tour : chaque fermeture capture la sienne. Avant 1.22, toutes
capturaient la même variable et affichaient `222`. Le code écrit avant 1.22
utilisait `i := i` à l’intérieur de la boucle ; cette ligne est maintenant
inutile, et `go vet` ne la reproche pas.

## Ombrage

```go
x := 1
{
	x := 2   // nouvelle variable, le x extérieur ne change pas
	_ = x
}
fmt.Println(x)   // 1

if v, err := load(); err == nil {
	// v et err vivent dans le if
} else {
	// convention : seule l'erreur est renseignée dans la branche d'échec
}
```

`:=` déclare dès qu’une variable de gauche est nouvelle dans le bloc courant. Une
variable intérieure masque l’extérieure jusqu’à la fin du bloc, sans la modifier.

## Pièges à retenir

```go
defer file.Close()        // erreur ignorée : préférer defer func(){ _ = f.Close() }()
defer rows.Close()        // defer dans une boucle = connexions ouvertes jusqu'au bout
defer func() { recover() }() // recover ignoré : la panique continue
```

Un `defer` coûte peu (une entrée de pile, quelques nanosecondes), mais il retarde
tout ce qu’il retient : fichiers, verrous, connexions. Une fonction longue qui
diffère une ressource la garde ouverte.
