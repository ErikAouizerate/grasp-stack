# Les pièges

Le shell ne signale presque rien : un mot mal cité devient deux arguments, un `cd` raté laisse le
script continuer, et une redirection mal placée vide le fichier qu'elle devait lire. Voici les
erreurs qui passent en silence.

## Le mot non cité

Un `$var` sans guillemets est découpé sur les espaces **puis** globé.

```bash
f() { printf '[%s]\n' "$@"; }

v="a b"
f $v        # [a] puis [b]
f "$v"      # [a b]
f "*"       # [*] : le glob est cité
f *         # un mot par fichier du dossier
```

Le pire cas est une variable vide : `rm $dir/file` devient `rm /file` quand `$dir` est vide.

| Écrit | Ce que reçoit la commande |
|---|---|
| `$v` | les mots après découpage et globbing |
| `"$v"` | un seul mot, tel quel |
| `"${v}"` | idem (les accolades ne citent rien, elles délimitent) |
| `$@` | chaque argument redécoupé |
| `"$@"` | chaque argument intact |

## Tester une variable vide

```bash
x=""
[ $x = y ]     # "[: =: unary operator expected" : deux mots au lieu de trois
[ "$x" = y ]   # faux, proprement
[[ $x = y ]]   # faux, proprement : [[ ]] ne découpe pas
```

Un `[` est une **commande** : elle reçoit des mots déjà découpés. `[[` est un mot-clé du shell, il
voit la variable non citée sans la découper. Deux règles qui en découlent :

| Écrit | Résultat | Pourquoi |
|---|---|---|
| `[ "$v" = x ]` | comparaison | trois mots pour `[` |
| `[ "$v"=x ]` | toujours vrai | un seul mot `abc=x`, non vide |
| `[ "$v" -eq 0 ]` | erreur si `v` n'est pas un nombre | `-eq` est numérique |
| `[[ $v == x* ]]` | motif | `==` fait du pattern matching dans `[[ ]]` |

## Redirections qui se mordent la queue

```bash
sort f > f      # f est vidé AVANT que sort le lise : fichier vide
sort f > g      # correct
```

La redirection est ouverte avant le lancement de la commande : la même ligne des deux côtés d'un
`>` ne peut pas marcher.

```bash
cmd > out 2>&1    # stdout dans out, puis stderr là où va stdout : out
cmd 2>&1 > out    # stderr sur le terminal, stdout dans out : l'ordre est lu de gauche à droite
```

`2>&1` **duplique** le descripteur courant de `1` ; il ne dit pas « stderr va vers stdout » dans
l'absolu.

## Boucles et sous-shells

Chaque côté d'un pipe tourne dans son propre processus : ce qui est modifié à droite est perdu.

```bash
n=0
printf 'a\nb\n' | while read -r l; do n=$((n + 1)); done
printf '%s\n' "$n"        # 0 : la boucle a tourné dans un sous-shell
```

| Écrit | Où tourne la boucle |
|---|---|
| `cmd \| while …` | sous-shell : les variables meurent |
| `while … ; done < file` | shell courant : les variables survivent |
| `while … ; done < <(cmd)` | shell courant, avec une commande |
| `for f in $(cmd)` | découpage sur les espaces + globbing : `for f in "$dir"/*` ou `while read` |

## cd et erreurs silencieuses

```bash
cd /nowhere        # message, statut 1, et le script continue
cd /nowhere && …   # la suite ne tourne pas
set -e             # arrête le script… sauf dans un if, un &&, un ||, un !
```

Un `cd` raté est le bug le plus coûteux : tout ce qui suit s'exécute dans le dossier précédent.
Même chose pour `read` qui échoue à la dernière ligne sans saut de ligne final : la ligne est
perdue, pas d'erreur.

## echo et printf

```bash
echo "-n"         # rien : -n est pris pour une option
printf '%s\n' "-n"  # -n
v=-e
echo "$v"         # rien du tout
```

`echo` interprète ses premiers arguments comme des options. Dès qu'une valeur peut venir d'une
variable, `printf '%s\n' "$v"` est la seule forme sûre — et c'est aussi la seule qui ne change pas
de comportement entre deux `echo` (celui de bash, celui de BusyBox).

## Ce qui s'ajoute sans prévenir

| Erreur | Ce qu'on croit | Ce qui se passe |
|---|---|---|
| `rm -rf "$dir"/*` avec `dir` vide | vide le dossier | vide tout à la racine |
| `cmd \| head -1` | arrête `cmd` | `cmd` meurt sur SIGPIPE, le statut disparaît |
| `$(cmd)` | renvoie la sortie | supprime les sauts de ligne de fin |
| `[ $? -eq 0 ]` après une autre commande | teste `cmd` | teste le dernier `echo` |
| `for f in *.txt` sans correspondance | zéro tour | un tour avec le texte `*.txt` |
| `read` sans `-r` | lit la ligne | mange les barres obliques |

## La liste de contrôle

1. Chaque `$var` est-il cité ?
2. Chaque `local` est-il là où il faut ?
3. Une boucle lit-elle depuis un fichier plutôt qu'un pipe ?
4. Une redirection écrit-elle dans le fichier qu'elle lit ?
5. Le `cd` est-il dans une chaîne `&&` ou vérifié ?
6. Une valeur qui commence par `-` passe-t-elle par `printf`, pas `echo` ?
