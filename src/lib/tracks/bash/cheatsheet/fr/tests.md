# Tests et conditions

`[` n'est pas une syntaxe : c'est une commande, l'ancien `test`. `[[` est un mot-clé du shell. Tout le
reste en découle — le découpage des mots, `&&` à l'intérieur, `>` qui devient une redirection. Un test
mal écrit ne lève pas d'erreur visible : il prend simplement la mauvaise branche.

## `[` est une commande, `[[` est un mot-clé

| Écriture | Ce que le shell en fait | Piège |
|---|---|---|
| `[ -z "$x" ]` | une commande à quatre arguments | sans guillemets, `$x` peut en ajouter |
| `[[ -z $x ]]` | un mot-clé, une seule expression | les guillemets sont facultatifs |
| `[ -n $a && -n $b ]` | deux commandes | `&&` coupe la ligne, `[` reste sans `]` |
| `[[ -n $a && -n $b ]]` | un seul test | `&&` y est un opérateur, pas un séparateur |
| `[ "$a" = *.txt ]` | glob développé avant l'appel | compare des noms de fichiers |
| `[[ $a = *.txt ]]` | filtrage par motif | c'est voulu ici |

```bash
x="a b c"
[ -z $x ]      # bash: [: too many arguments  → statut 2, la branche else passe
[ -z "$x" ]    # faux, statut 1
[[ -z $x ]]    # faux, statut 1 : pas de découpage
```

Le statut 2 n'est pas « faux » : c'est une erreur d'utilisation. Dans un `if` elle prend la branche
`else` sans rien signaler.

## Une variable vide sans guillemets

```bash
x=""
[ -n $x ]      # vrai ! le test ne reçoit qu'un mot : -n
[ -n "$x" ]    # faux
```

Sans guillemets, une expansion vide disparaît. `[ -n ]` est un test à un argument : il est vrai parce
que la chaîne `-n` n'est pas vide. Même cause, autre effet : `[ $x = yes ]` devient `[ = yes ]`, qui
échoue en `unary operator expected`.

## Chaînes : `=`, `==` et les motifs

`=` et `==` sont équivalents ; `==` n'est pas POSIX, mais bash l'accepte dans `[ ]` comme dans `[[ ]]`.
La différence vraie est ailleurs : dans `[[ ]]`, le membre de droite est un **motif** sauf s'il est cité.

```bash
f=notes.txt
[[ $f = *.txt ]]      # vrai : motif
[[ $f == "*.txt" ]]   # faux : chaîne littérale
[[ $f != *.md ]]      # vrai : != filtre aussi
```

Dans `[ ]`, c'est le shell qui développe le glob avant l'appel : sans fichier correspondant, `*.txt`
reste littéral et la comparaison échoue ; avec plusieurs fichiers, `[` reçoit trop d'arguments. D'où la
règle : `[` pour du texte exact, `[[ ]]` dès qu'on parle de motif.

## Nombres : `-eq`, `-gt`, et le piège de `>`

| Intention | Correct | Faux |
|---|---|---|
| `a > b` | `[ "$a" -gt "$b" ]` | `[ "$a" > "$b" ]` crée un fichier `$b` |
| `a < b` | `[ "$a" -lt "$b" ]` | `[ "$a" < "$b" ]` lit le fichier `$b` |
| `a >= b` | `-ge` | `=>` n'existe pas |
| égalité de nombres | `-eq` / `-ne` | `=` compare du texte |

```bash
[ 10 > 9 ]        # vrai, et un fichier nommé 9 apparaît dans le répertoire
[ 10 -gt 9 ]      # vrai, comparaison numérique
[[ 10 > 9 ]]      # faux : comparaison de chaînes, "1" passe avant "9"
```

`-eq`, `-lt`, `-gt` ne mentent pas : sur une valeur non numérique ils renvoient 2 avec
`integer expected`, ce qui ressemble à un `else`. Pour valider une entrée, passe par une regex :

```bash
[[ $1 =~ ^[0-9]+$ ]] || { echo "entier attendu" >&2; exit 2; }
```

## Fichiers : six opérateurs, six questions différentes

| Opérateur | Vrai quand |
|---|---|
| `-e` | le chemin existe, quel qu'il soit |
| `-f` | c'est un fichier régulier, **lien suivi** |
| `-d` | c'est un répertoire |
| `-s` | il existe et n'est pas vide |
| `-L` | c'est un lien symbolique, **cible non suivie** |
| `-r` `-w` `-x` | accessible en lecture, écriture, exécution |

```bash
ln -s /etc/hostname f       # lien vers un fichier régulier
ln -s /nope casse           # lien cassé
[ -f f ] && [ -L f ]        # les deux vrais : -f suit, -L regarde le lien
[ -e casse ]                # faux
[ -L casse ]                # vrai : le lien existe, sa cible non
```

`[ -f "$p" ]` ne répond donc pas à « est-ce que le chemin existe » : pour `/tmp` c'est faux, `-e` est
vrai.

## Chaîne vide : `-z` et `-n`

- `-z "$x"` est vrai quand la chaîne est vide ;
- `-n "$x"` est vrai quand elle ne l'est pas ;
- `[ "$x" ]` est exactement `-n "$x"`, sans deuxième argument.

Sous `set -u`, tester une variable jamais affectée arrête le script : écris `[ -z "${x:-}" ]`.

## Arithmétique : `(( ))`

`(( ))` évalue une expression et renvoie 0 si le résultat est non nul, 1 s'il est nul.

```bash
n=0
(( n++ ))          # statut 1 : l'expression vaut l'ancienne valeur, 0
(( ++n ))          # statut 0 : l'expression vaut la nouvelle valeur, 2
if (( n > 0 )); then echo positif; fi
```

Deux conséquences. Sous `set -e`, `(( n++ ))` tue le script quand `n` vaut 0 ; et comme les noms
inconnus valent 0, `x=abc; (( x > 0 ))` est simplement faux, sans erreur : `(( ))` ne valide rien.

## `!` et les conditions composées

`!` inverse le statut d'une commande, pas d'une expression : `[ ! -e "$f" ]` (l'espace est
obligatoire), `if ! grep -q motif fichier; then`. Dans `[ ]`, `-a` et `-o` combinent des tests mais
deviennent ambigus dès qu'un opérande ressemble à `-a` ; `[[ ]]` et `&&` n'ont pas ce défaut. Une
commande niée est « en condition » : `set -e` ignore son échec.

## `if cmd` plutôt que `[ $? -eq 0 ]`

| Écriture | Verdict |
|---|---|
| `if cmd; then` | le statut est testé directement |
| `cmd; if [ $? -eq 0 ]; then` | correct, si rien ne s'intercale |
| `cmd; echo fait; if [ $? -eq 0 ]` | faux : `$?` est celui de `echo` |
| `if [ $? -eq 0 ]; then` seul | teste le statut d'avant le `if` |

`$?` est écrasé par la commande suivante, `echo` et `[` compris. Le tester veut dire l'utiliser tout de
suite, ou le ranger : `status=$?`.

## À retenir

- `[[ ]]` dans du bash, `[` seulement pour du texte exact et des opérateurs de fichier ; cite toujours
  les expansions, sans quoi une chaîne vide change le nombre d'arguments.
- `-gt`, `-lt`, `-eq` pour les nombres ; `>` et `<` n'en sont pas.
- `-f` suit les liens, `-L` non, `-e` accepte les répertoires.
- `(( ))` renvoie un statut : sous `set -e`, `(( n++ ))` sur 0 arrête le script.
- Vérifie ce que vaut `$?` avant de le comparer.
