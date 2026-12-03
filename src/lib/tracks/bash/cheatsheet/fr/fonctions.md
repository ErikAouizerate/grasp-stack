# Fonctions et portée

Une fonction bash n'est pas une fonction : c'est une commande nommée, avec sa propre liste
d'arguments, son propre statut de sortie, et **aucune portée** sauf celle que tu déclares.

## Définir, appeler

```bash
greet() {                       # la forme qui marche partout
    printf 'bonjour %s\n' "$1"
}
function greet { … }            # accepté par bash, jamais nécessaire
```

La définition est elle-même une commande : elle doit être **exécutée** avant l'appel. Un script
qui appelle `greet` avant la ligne `greet() {` échoue avec `greet: command not found`, même si la
définition est plus bas dans le fichier.

| Écrit | Effet |
|---|---|
| `greet() { … }` | crée la commande `greet` |
| `greet alice` | appelle `greet` avec `$1=alice` |
| `greet alice bob` | `$1=alice`, `$2=bob`, `$#=2` |
| `type greet` | dit si c'est une fonction, un alias ou un fichier |
| `declare -f greet` | affiche le corps de la fonction |

## $@, $*, $#

| Forme | Ce que ça donne avec `set -- "a b" c` |
|---|---|
| `"$@"` | deux mots : `a b`, `c` — la seule forme sûre |
| `$@` | découpé sur les espaces, puis globé : `a`, `b`, `c` |
| `"$*"` | un seul mot : `a b c` (joint par le premier caractère de `IFS`) |
| `$*` | idem, puis redécoupé |
| `$#` | `2` |
| `shift` | jette `$1`, `$@` devient `c`, `$#` devient `1` |

`for x in "$@"` est le passe-plat par défaut : il transmet chaque argument intact, espaces
compris. `for x in $@` est le bug classique qui coupe un nom de fichier en deux.

## return, exit, et le statut

Une fonction ne « renvoie » pas de valeur : elle renvoie un **statut**, 0 à 255.

```bash
exists() {
    [ -e "$1" ]        # le statut de la dernière commande est celui de la fonction
}

if exists "$file"; then …   # teste le statut, pas une valeur
```

| Écrit | Effet |
|---|---|
| `return 1` | quitte la fonction, statut 1, le script continue |
| `exit 1` | quitte le **script**, statut 1 |
| `printf '%s\n' "$v"` | pour renvoyer une *valeur*, on l'écrit sur stdout et l'appelant la capture |
| `v=$(f)` | capture la sortie, pas le statut |
| `if v=$(f); then` | capture la sortie **et** teste le statut |

```bash
upper() { printf '%s\n' "${1^^}"; }
name=$(upper alice)     # alice → ALICE
```

## Portée : tout est global, sauf local

Sans `local`, une affectation dans une fonction modifie la variable de l'appelant — et même une
variable globale si l'appelant n'en a pas.

```bash
count() {
    n=1                    # global : n existe maintenant dans tout le shell
}
n=0
count
printf '%s\n' "$n"         # 1
```

```bash
count() {
    local n=1              # locale à cet appel, restaurée en sortant
}
```

| Écrit | Portée |
|---|---|
| `n=1` | le shell entier |
| `local n=1` | la fonction en cours, et ses appels imbriqués |
| `local -r n=1` | idem, en lecture seule |
| `export n=1` | transmise aux processus enfants (`env` la voit) |

`local` est **la** différence entre une récursion juste et une récursion qui écrase les valeurs de
l'appelant :

```bash
depth() {
    local d=$1
    [ "$d" -le 0 ] && { printf '0\n'; return; }
    printf '%s\n' "$((d + $(depth $((d - 1)))))"
}
```

Sans `local d`, chaque appel écrase le `d` du parent et la valeur de retour est fausse.

## source contre ./script

| Écrit | Ce qui se passe |
|---|---|
| `source ./lib.sh` ou `. ./lib.sh` | le fichier tourne **dans le shell courant** : variables et fonctions survivent |
| `./lib.sh` | nouveau processus : rien ne remonte, même pas un `cd` ni un `export` |
| `export -f f` | exporte la fonction vers bash enfants |
| `sh ./lib.sh` | nouveau shell, souvent sans bash : `[[ ]]` peut casser |

C'est pour ça qu'un script « configuré » se source (`. .env`) et qu'un script de tâche s'exécute.

## À retenir

- `"$@"` partout, sauf besoin explicite de joindre.
- `local` dès la première affectation dans une fonction.
- `return` pour un statut, `printf` + `$(...)` pour une valeur.
- `exit` seulement quand tout le script doit s'arrêter.
- La définition doit être lue avant l'appel, pas forcément écrite avant.
