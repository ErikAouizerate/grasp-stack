# Commandes et guillemets

Une commande se lit en deux temps : le shell découpe, substitue et remplace les motifs,
puis le programme reçoit des mots déjà cuits. Presque tous les bugs de quoting viennent
de l'écart entre ce que tu as écrit et ce que la commande reçoit.

## Le shell découpe avant d'exécuter

Un mot non cité est découpé sur les espaces, les tabulations et les retours à la ligne,
puis chaque morceau contenant `*`, `?` ou `[` est remplacé par les fichiers qui
correspondent.

| Écrit | Ce que reçoit la commande | Pourquoi |
|---|---|---|
| `v="a b"; printf '[%s]' $v` | `[a][b]` | deux mots, `printf` boucle sur ses arguments |
| `v="a b"; printf '[%s]' "$v"` | `[a b]` | les guillemets doubles gardent le mot entier |
| `echo a b   c` | `a b c` | `echo` rejoint ses arguments par un espace |
| `echo *.log` | `*.log` | aucun fichier ne correspond : le motif reste littéral |
| `echo *.log` avec un fichier | `app.log` | le shell a remplacé le motif avant l'appel |

Une règle couvre presque tout : cite `"$v"`. Un motif qui ne correspond à rien n'est pas
une erreur, il passe littéralement — c'est comme ça qu'on efface des fichiers en croyant
lister un dossier vide.

## Trois sortes de guillemets

| Forme | Substitue | À retenir |
|---|---|---|
| `'...'` | rien | tout est littéral, même `$` et `\` |
| `"..."` | `$v`, `$(...)`, les backticks | `\$`, `\"`, `\\` et le backslash-backtick restent échappables |
| `$'...'` | les échappements `\n`, `\t`, `\x41` | c'est un guillemet, donc pas de découpage |
| `\x` | rien | protège un seul caractère : `a\ b` est un mot |

```bash
echo 'a\nb'      # a\nb : une seule ligne, le backslash est littéral
echo $'a\nb'     # deux lignes
echo "a$'\n'b"   # a$'\n'b : $'...' n'est pas reconnu dans "..."
```

`$'...'` n'est pas une expansion, c'est une autre façon de citer. Dans `"..."`, un `$`
suivi d'une quote simple ne déclenche rien : le texte sort tel quel.

## echo contre printf

`echo` traite ses arguments de tête comme des options. Un argument qui vaut `-n` ou `-e`
disparaît, même s'il vient d'une variable :

```bash
echo "$1"          # si $1 vaut -n : rien du tout
printf '%s\n' "$1" # -n, quel que soit le contenu
```

`printf` ne fait jamais ça, et son format est répété autant de fois qu'il y a des
arguments :

| Écrit | Sortie | Pourquoi |
|---|---|---|
| `printf '%s\n' a b` | `a` puis `b` | le format est réutilisé pour chaque argument |
| `printf '%s ' a b` | `a b ` | aucun retour à la ligne automatique |
| `printf 'a\tb'` | `a`, tabulation, `b` | le format interprète `\t`, pas `%s` |
| `printf '%s' 'a\tb'` | `a\tb` | `%s` recopie le texte, échappements compris |

Règle pratique : `printf '%s\n' "$x"` dès que le contenu peut commencer par `-`, `echo`
seulement pour un message que tu écris toi-même.

## Séparer ou enchaîner

| Écrit | Effet |
|---|---|
| `a ; b` | `b` tourne toujours |
| `a && b` | `b` seulement si `a` réussit |
| `a \|\| b` | `b` seulement si `a` échoue |
| `a &` | `a` en arrière-plan, son PID arrive dans `$!` |

`&&` et `||` ont la même priorité et s'associent à gauche, pas par groupes logiques :

```bash
false && echo a || echo b   # b
true || echo a && echo b    # b, car (true || echo a) réussit
```

`;` n'efface rien : ce qui reste dans `$?` est le statut de la **dernière** commande
exécutée, pas de la plus importante.

```bash
false && echo jamais
echo $?    # 1 : le statut de la liste &&, pas celui d'un echo
```

## $(...) plutôt que les backticks

La substitution de commande remplace le texte par la sortie de la commande, sans son
retour à la ligne final. Elle tourne dans un sous-shell : tout ce qu'elle modifie meurt
avec elle.

```bash
x=1
echo $(x=2; echo $x) $x    # 2 1
```

`$(...)` se cite comme le reste : `"$(...)"` garde les espaces et les lignes, la forme
nue les découpe. Les backticks font la même chose mais ne s'imbriquent pas sans
échappement, et ils mangent les antislashs.

## Les arguments qui ressemblent à des options

Deux réflexes qui coûtent une heure chacun :

```bash
rm -- -n              # supprime le fichier nommé -n
cp -- "$src" "$dst"   # $src commençant par -, sans -- c'est une option
mkdir -- -x           # même combat
```

`--` termine la liste des options : tout ce qui suit est un opérande. Et une assignation
placée devant une commande ne vit que le temps de cette commande :

```bash
x=1
x=2 true
echo $x    # 1 : l'assignation était l'environnement de true, pas du shell
```

## À retenir

- cite `"$v"` par défaut, `$v` nu seulement quand tu veux le découpage ;
- `'...'` littéral, `"..."` qui substitue, `$'...'` pour les échappements ;
- `printf '%s\n'` dès que le contenu peut commencer par `-` ;
- `;` toujours, `&&` si la suite en dépend, `||` pour le repli ;
- `$?` est le statut de la dernière commande, pas de la commande importante ;
- `--` avant tout argument qui pourrait passer pour une option.
