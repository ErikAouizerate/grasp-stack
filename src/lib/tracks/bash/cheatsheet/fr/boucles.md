# Boucles et lecture

Une boucle en bash n'est pas un bloc lexical, c'est une commande composée : tout ce qui la nourrit —
un pipe, un glob, une substitution — peut la faire tourner dans un autre processus, et c'est là que
les variables se perdent.

## `for` parcourt des mots

```bash
for f in *.txt; do
    echo "$f"
done
```

Le motif est étendu **avant** la boucle. Sans correspondance, bash ne retire rien : la boucle fait un
tour avec le motif littéral `*.txt`. `shopt -s nullglob` est ce qui donne zéro tour.

| Écriture | Tours |
|---|---|
| `for f in *.txt` | un par fichier, ou un seul avec le motif littéral si rien ne correspond |
| `for f in "$@"` | un par argument, espaces compris |
| `for f in $@` | un par **mot** : `"a b"` en fait deux |
| `for f in "$*"` | un seul tour, tous les arguments collés |

`"$@"` est la seule forme qui garde les arguments entiers, et un argument vide reste un tour.

## La liste du `for` est figée à l'entrée

```bash
set -- a b
n=0
for x in "$@"; do
    n=$((n + 1))
    shift
done
echo "$n $#"     # 2 0
```

`$@` est développé une fois, avant le premier tour : le `shift` vide la liste des arguments sans
raccourcir les tours déjà prévus.

## Compter avec `for`

```bash
for i in {1..3}; do echo "$i"; done          # 1 2 3
n=3
for i in {1..$n}; do echo "$i"; done         # un tour : {1..3}
for i in $(seq 1 "$n"); do echo "$i"; done   # 1 2 3, un processus de plus
for ((i = 0; i < 3; i++)); do echo "$i"; done   # 0 1 2
```

L'accolade s'étend sur des **bornes littérales**, avant l'expansion des variables : une borne
variable passe par `seq`. La forme C ne prend pas de `$` dans les parenthèses, c'est déjà de
l'arithmétique.

## `while read` : le sous-shell qui avale les variables

```bash
n=0
printf 'a\nb\n' | while read -r l; do n=$((n + 1)); done
echo "$n"        # 0
```

Chaque côté du pipe tourne dans son propre processus : le `n` incrémenté est celui d'un sous-shell,
perdu à sa sortie. Le compteur reste à zéro, sans erreur, sans message.

Les trois formes qui restent dans le shell courant :

```bash
while IFS= read -r l; do n=$((n + 1)); done < fichier
while IFS= read -r l; do n=$((n + 1)); done < <(cmd)
while IFS= read -r l; do n=$((n + 1)); done <<'EOF'
a
b
EOF
```

## `IFS=` et `-r`

| Écriture | Effet |
|---|---|
| `read l` | rogne les espaces de tête et de queue, mange les `\` |
| `read -r l` | garde les `\` |
| `IFS= read -r l` | garde aussi les espaces : `" a "` reste `" a "` |

```bash
printf ' a\n' | while IFS= read -r line; do echo "[$line]"; done   # [ a]
```

## La dernière ligne sans saut final

```bash
printf 'a\nb' | while read -r l; do echo "<$l>"; done           # <a> seulement
printf 'a\nb' | while read -r l || [ -n "$l" ]; do echo "<$l>"; done   # <a> puis <b>
```

Le dernier `read` échoue en remplissant quand même `l` : le corps ne tourne pas et la ligne est
perdue. Le `|| [ -n "$l" ]` rattrape ce tour.

## `until`

```bash
until [ "$n" -le 0 ]; do
    echo "$n"
    n=$((n - 1))
done
```

`until` tourne **tant que la condition est fausse**, l'inverse de `while`. Si elle est vraie dès le
départ, le corps ne s'exécute pas une seule fois.

## `break` et `continue`

```bash
for i in 1 2; do
    for j in a b; do
        break 2       # sort des deux boucles, pas seulement de l'interne
    done
done
```

`break` et `continue` ne parlent qu'à la boucle où ils sont écrits. `break 2` et `continue 2`
remontent d'un niveau : sans le chiffre, la boucle externe continue son tour comme si de rien n'était.

## `shift` : consommer les arguments

```bash
while [ "$#" -gt 0 ]; do
    echo "$1"
    shift
done
```

`shift` jette `$1` et décale le reste ; `shift 2` en jette deux. Toujours tester `$#` avant de lire
`$1`, sinon `set -u` arrête le script.

## Charger un fichier en un tour

```bash
mapfile -t rows < fichier
echo "${#rows[@]} ligne(s), première : ${rows[0]}"
```

`mapfile -t` (ou `readarray -t`) donne un tableau d'une ligne par élément, sans le `\n` final.
Sans `-t`, chaque élément garde son saut de ligne et `"${rows[0]}"` s'affiche en deux lignes.
Comme `while read`, un `mapfile` placé dans un pipe remplit un tableau qui meurt avec le sous-shell.
