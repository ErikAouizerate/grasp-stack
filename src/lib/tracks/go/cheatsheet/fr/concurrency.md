# Goroutines et canaux

`go` lance une fonction et rend la main immédiatement ; un canal transporte des
valeurs et c’est lui qui ordonne les goroutines. Le programme se termine quand
`main` revient : ce que personne n’attend est tué en route, et ce qui attend pour
toujours finit en interblocage que le runtime nomme lui-même.

## Lancer une goroutine

```go
go work()                    // rend la main tout de suite
go func(n int) {              // les arguments sont évalués à l'appel
	fmt.Println(n)
}(3)
```

`go` ne renvoie ni valeur ni erreur : un canal sert à récupérer un résultat.
Quand `main` rend la main, le programme se termine et les autres goroutines sont
tuées, même au milieu d’un calcul. Une goroutine bloquée pour toujours ne fait
pas échouer le programme : c’est une fuite, pas une erreur. Quand plus aucune
goroutine ne peut avancer, le runtime arrête tout :
`fatal error: all goroutines are asleep - deadlock!`.

## Canaux non tamponnés

| Code | Ce qui se passe | Pourquoi |
|---|---|---|
| `make(chan int)` | envoi et réception se rencontrent | pas de place pour stocker |
| `ch <- 1` sans récepteur dans `main` | interblocage | l’envoi attend un récepteur |
| `go func() { ch <- 1 }()` puis `<-ch` | affiche `1` | la réception libère l’envoi |

```go
ch := make(chan int)
go func() { ch <- 42 }()
fmt.Println(<-ch) // 42 — la réception débloque l'envoi
```

Un canal non tamponné est un rendez-vous : l’émetteur et le récepteur doivent
être là en même temps, dans n’importe quel ordre.

## Canaux tamponnés

| Expression | Résultat | Pourquoi |
|---|---|---|
| `make(chan int, 3)` puis un envoi | `len` vaut 1, `cap` vaut 3 | `len` compte les valeurs en attente |
| `make(chan int, 3)` puis quatre envois | le quatrième bloque | le tampon est plein |
| `make(chan int, 1)` puis deux envois dans `main` | interblocage | rien ne libère la place |
| `make(chan int, 0)` | identique à `make(chan int)` | capacité nulle |
| `var ch chan int` ; `len`, `cap` | `0 0` | canal `nil`, aucun tampon |

Le tampon retarde le rendez-vous, il ne le supprime pas : une fois plein, l’envoi
attend comme sur un canal non tamponné.

## `close` et la réception zéro

| Code | Résultat | Pourquoi |
|---|---|---|
| `v, ok := <-ch` après `close(ch)` | `0 false` | valeur zéro du type, `ok` faux |
| `make(chan int, 1)`, `ch <- 1`, `close(ch)`, deux réceptions | `1` puis `0` | le tampon se vide avant le zéro |
| `for v := range ch` | draine, puis sort | `range` s’arrête sur `close` |
| `ch <- 1` sur un canal fermé | `panic: send on closed channel` | la fermeture est définitive |
| second `close(ch)` | `panic: close of closed channel` | un seul `close` par canal |
| `close` sur un canal `nil` | `panic: close of nil channel` | `nil` n’est pas un canal |

```go
ch := make(chan int, 1)
ch <- 1
close(ch)
fmt.Println(<-ch) // 1 — la valeur du tampon sort malgré la fermeture
fmt.Println(<-ch) // 0 — canal vide et fermé
```

`close` appartient à l’émetteur : une fois, après le dernier envoi. Plusieurs
émetteurs → un `sync.WaitGroup` dont la dernière goroutine ferme. Go n’offre pas
de `isClosed` : c’est `ok` ou `range` qui répondent.

## select

| Code | Résultat | Pourquoi |
|---|---|---|
| `select` avec `default` sur un canal vide | `default` tout de suite | aucun `case` prêt |
| `case` sur un canal fermé | part aussitôt, valeur zéro | une réception fermée est toujours prête |
| `case` sur un canal `nil` | jamais choisi | un canal `nil` bloque pour toujours |
| deux `case` prêts | tirage au sort | aucune priorité, aucun ordre |
| aucun `case` prêt, pas de `default` | interblocage | `select` attend |

```go
select {
case v := <-ch:
	fmt.Println(v)
case <-time.After(time.Second):
	fmt.Println("timeout") // un canal vide, une seconde plus tard
}

select { // tentative, sans attendre : default est toujours prêt
case v := <-ch:
	fmt.Println(v)
default:
	fmt.Println("empty")
}
```

`select {}` sans aucun `case` bloque pour toujours. Un `case` sur un canal `nil`
est le moyen idiomatique de désactiver une branche. Pour une priorité, tenter la
première réception dans un `select` avec `default` avant le `select` bloquant :
lui seul décide au hasard.

## sync.WaitGroup

```go
var wg sync.WaitGroup
for i := 0; i < n; i++ {
	wg.Add(1)
	go func(i int) { defer wg.Done(); work(i) }(i)
}
wg.Wait()
```

- `wg.Add(1)` avant le `go`, dans la goroutine appelante : un `Add` placé dans la
  goroutine peut arriver après le `Wait`, qui rend alors la main trop tôt.
- un compteur à zéro fait rendre la main à `Wait` immédiatement, sans erreur.
- un `WaitGroup` passé par valeur est copié : le `Done` porte sur la copie et
  l’original attend pour toujours. `go vet` le signale (`copies lock value`).
- un `Done` de trop panique : `sync: negative WaitGroup counter`.

## sync.Mutex

```go
var mu sync.Mutex
mu.Lock()
defer mu.Unlock()
```

- Pas réentrant : un second `Lock` dans la même goroutine, sans `Unlock` entre les
  deux, bloque pour toujours.
- Le mutex se copie avec le struct : un récepteur par valeur (`func (c Counter)`)
  verrouille une copie, l’original reste intact et le compteur ne bouge pas.
  `go vet` le dit : `passes lock by value`.
- Pour partager, un récepteur pointeur (`func (c *Counter)`) ou un paramètre
  `*sync.Mutex`.
- `defer mu.Unlock()` relâche le verrou même sur un retour anticipé ; `Lock` et
  `Unlock` doivent rester dans la même goroutine.

## Fuites, course, interblocages

```go
var never chan int
never <- 1 // bloque pour toujours
```

- Canal `nil` : envoi et réception bloquent pour toujours, sans panic.
- Une goroutine qui envoie sur un canal que personne ne lit reste bloquée : la fuite ne se voit pas, le programme continue.
- `for v := range ch` sur un canal que personne ne ferme attend une valeur qui
  n’arrivera jamais.
- Deux goroutines qui écrivent la même variable sans verrou : le résultat dépend
  de l’entrelacement. En local, `go run -race main.go` le signale ; le sandbox de
  ce site n’a pas le détecteur, donc à toi de raisonner sur l’ordre.

## Les pièges en une table

| Code | Ce qui se passe | Pourquoi |
|---|---|---|
| `ch <- 1` sans récepteur | `all goroutines are asleep - deadlock!` | personne ne libère l’envoi |
| `close(ch)` deux fois | `panic: close of closed channel` | la fermeture est unique |
| `v, ok := <-ch` sur un canal fermé | `0 false` | valeur zéro, pas de blocage |
| `select` avec deux `case` prêts | l’un des deux, au hasard | pas d’ordre de lecture |
| `wg.Wait()` à compteur zéro | rend la main tout de suite | rien à attendre |
| `mu.Lock()` deux fois dans la même goroutine | interblocage | mutex non réentrant |
| `WaitGroup` ou `Mutex` par valeur | `Done`/`Unlock` sur une copie | le struct est copié à l’appel |
