# Codes de retour et erreurs

Chaque commande renvoie un entier de 0 à 255 : 0 pour un succès, autre chose pour un échec. Le shell,
lui, n'arrête rien de lui-même. Un script dont la ligne 3 échoue peut très bien finir avec le statut 0 —
c'est même le cas le plus fréquent en production.

## `$?` : le statut d'une seule commande, la dernière

| Après | `$?` vaut |
|---|---|
| `false` | 1 |
| `false; echo $?` | 1 |
| `false; echo fait; if [ $? -eq 0 ]` | 0 : celui de `echo` |
| `if false; then :; fi; echo $?` | 0 : un `if` sans branche réussit |
| `grep -q motif fichier` sans correspondance | 1 |

`$?` est écrasé par la commande suivante, `echo` et `[` compris. Le tester, c'est l'utiliser tout de
suite :

```bash
if ! grep -q motif fichier; then
    echo "motif absent" >&2
    exit 1
fi
```

ou le ranger : `grep -q motif fichier; status=$?`.

## `set -e` : plus étroit qu'on ne croit

`set -e` arrête le script quand une commande échoue, sauf là où l'échec est *attendu* :

```bash
set -e
false                  # arrêt
false || true          # continue : la liste réussit
if false; then :; fi    # continue : la condition est testée
! false                 # continue : la commande est niée
x=$(false)              # arrêt : l'affectation échoue
```

Deux cas surprennent vraiment :

- `cd /nope && cmd` **continue** : `cd` n'est pas la dernière commande de la liste, `set -e` l'ignore,
  et la suite s'exécute dans le mauvais répertoire ;
- une fonction dont le corps contient `false`, appelée dans un `if` ou dans un `&&`, ne s'arrête
  jamais : l'exemption couvre tout le corps, pas seulement la ligne d'appel.

```bash
cd /nope && tar xf app.tar
rm -rf build        # s'exécute quand même, depuis le répertoire courant
```

```bash
set -e
f() { local x=$(false); echo encore; }
f                   # affiche encore : local renvoie son propre statut, 0
```

## `set -o pipefail`

```bash
false | true              # statut 0 : seule la dernière commande compte
set -o pipefail
false | true              # statut 1
true | false | true       # statut 1 : la dernière qui a échoué
```

Sans `pipefail`, un `grep` sans correspondance en tête de pipeline disparaît si la suite réussit.
Avec, `set -e` arrête dès le premier maillon fautif — et un producteur tué par un consommateur qui
ferme le tube fait sortir en 141 : `yes | head -1` réussit en 0, puis en 141 sous `pipefail`.

## `set -u`

```bash
set -u
printf '%s\n' "$1"           # script: 1: unbound variable  → arrêt
printf '%s\n' "${1:-}"       # ok, affiche une ligne vide
printf '%s\n' "${1:-none}"   # ok, affiche none
```

`${1-}` ne remplace que l'absence ; `${1:-}` remplace aussi le vide. Sous `set -u`, teste toujours
`${x:-}` plutôt que `$x` quand la variable peut manquer.

## `trap` : nettoyer, et signaler

```bash
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
```

Les guillemets simples sont obligatoires : avec des guillemets doubles, `$tmp` est développé **à la
pose** du trap, souvent avant l'affectation, et `rm -rf` reçoit une chaîne vide. `ERR` se déclenche
sur une commande qui échoue, avec les mêmes exemptions que `set -e` :

```bash
trap 'echo "échec ligne $LINENO" >&2' ERR
```

`$LINENO` est lu au déclenchement (guillemets simples) ; en doubles, il vaut la ligne du trap.
`trap - EXIT` retire le trap.

## `exit`, `return`, et le sous-shell

`exit 1` ferme le shell courant, donc tout le script ; `return 1` ne sort que de la fonction (hors
fonction, bash refuse et le script continue). Un sous-shell, lui, meurt seul :

```bash
( exit 1 ); echo $?        # 1, et le script continue
x=$(exit 3); echo $?       # 3, et le script continue
```

## Cacher un message n'est pas corriger

```bash
grep -q motif /nope 2>/dev/null; echo $?   # 2 : message masqué, échec intact
grep -q motif /nope || true; echo $?       # 0 : l'échec est perdu
```

`2>/dev/null` cache le diagnostic, pas le statut. `|| true` remet le statut à 0 : la commande suivante
ne verra plus rien, et le bug devient un silence.

## Les échecs qui passent inaperçus

- un pipeline sans `pipefail` dont le premier maillon échoue ;
- `local x=$(cmd)` qui avale le statut de `cmd` ;
- un `cd` non vérifié, qui laisse la suite dans le mauvais répertoire ;
- `cmd || true` qui efface le statut au lieu de le traiter ;
- un `trap` en guillemets doubles qui nettoie autre chose que prévu ;
- `[ $? -eq 0 ]` après un `echo` entre-temps.

Un script qui se termine en 0 doit le mériter : vérifie les commandes qui comptent, pas seulement
celles qui parlent.
