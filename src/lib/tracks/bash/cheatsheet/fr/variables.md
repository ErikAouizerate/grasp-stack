# Variables et expansion

Une variable bash est une chaîne, toujours. Pas de type, pas de conversion : ce qui change
d'une ligne à l'autre, c'est l'endroit où tu coupes son nom et la façon dont tu la cites.

## Assigner : pas d'espaces autour du =

| Écrit | Effet |
|---|---|
| `v=1` | assigne `1` à `v` |
| `v = 1` | lance la commande `v` avec les arguments `=` et `1` |
| `v= 1` | assigne la chaîne vide à `v`, puis lance `1` |
| `v="a b"` | assigne `a b`, les guillemets sautent à l'assignation |

Une assignation n'est pas une expression : le shell reconnaît `nom=valeur` comme un mot
d'une autre nature. Un espace autour du `=` suffit à en faire une commande ordinaire, donc
`bash: v: command not found`.

Dans un test, c'est l'inverse : l'espace est obligatoire.

```bash
[ "$v" = x ]   # compare $v à x
[ "$v"=x ]     # un seul argument, "abc=x", non vide : toujours vrai
```

## $v et ${v} : où finit le nom

`$v` s'arrête au premier caractère qui ne peut pas figurer dans un nom. Pour coller un
suffixe, il faut les accolades :

| Écrit, avec `v=app` | Ce qui est lu | Résultat |
|---|---|---|
| `echo "$v-2024"` | `$v` puis `-2024` | `app-2024` |
| `echo "$vsuffix"` | la variable `vsuffix`, vide | une ligne vide |
| `echo "${v}suffix"` | `$v` puis `suffix` | `appsuffix` |
| `echo "${v}_x"` | `$v` puis `_x` | `app_x` |

Les accolades servent aussi à couper le nom quand le suivant commence par une lettre, un
chiffre ou `_` — et à placer une expansion au milieu d'un mot sans ambiguïté.

## Vide n'est pas absente

`unset v` : la variable n'existe pas. `v=""` : elle existe et vaut la chaîne vide. Les deux
s'affichent pareil, et les valeurs de repli ne les traitent pas pareil :

| Écrit | `v` absente | `v` vide | `v=abc` |
|---|---|---|---|
| `${v-x}` | `x` | *(vide)* | `abc` |
| `${v:-x}` | `x` | `x` | `abc` |
| `${v:=x}` | `x`, et `v` vaut `x` | `x`, et `v` vaut `x` | `abc` |
| `${v:+x}` | *(vide)* | *(vide)* | `x` |

Les deux caractères à retenir : le `:` veut dire « ou vide ». `-` remplace sans assigner,
`:=` assigne la valeur de repli au passage, `:+` remplace quand la variable est renseignée.

```bash
unset v
echo "${v:-d} [$v]"   # d []
echo "${v:=d} [$v]"   # d [d] : := a écrit dans v
```

## Longueur et découpe par les bouts

`${#v}` donne un nombre de caractères, pas d'octets ni de mots.

| Écrit, avec `v=app-2024-03` | Ce que ça coupe | Résultat |
|---|---|---|
| `${#v}` | — | `11` |
| `${v#*-}` | le plus court préfixe, jusqu'au premier `-` | `2024-03` |
| `${v##*-}` | le plus long préfixe, jusqu'au dernier `-` | `03` |
| `${v%-*}` | le plus court suffixe, après le dernier `-` | `app-2024` |
| `${v%%-*}` | le plus long suffixe, après le premier `-` | `app` |

Le motif est un motif de glob (`*`, `?`, `[...]`), pas une expression régulière. Le piège
est la symétrie : `#` coupe devant, `%` coupe derrière, et la version doublée prend le plus
gourmand. Pour un chemin, `"${path##*/}"` est le nom de fichier, `"${path%/*}"` le dossier.

## Remplacer et changer la casse

| Écrit | Sur `v=banana` | Résultat |
|---|---|---|
| `${v/a/X}` | le premier `a` seulement | `bXnana` |
| `${v//a/X}` | tous les `a` | `bXnXnX` |
| `${v/#b/X}` | seulement au début | `Xanana` |
| `${v/%a/X}` | seulement à la fin | `bananX` |
| `${v^^}` | tout en majuscules | `BANANA` |
| `${v,,}` | tout en minuscules | `banana` |
| `${v^}` | la première lettre seulement | `Banana` |

Les motifs de `${v/a/X}` sont des globs eux aussi : `"${v//[0-9]/}"` efface les chiffres
sans passer par `tr`, et `"${v/#/-}"` préfixe la valeur parce que le motif vide correspond
au début du mot.

## Tableaux

```bash
a=(x y "z z")     # 3 éléments, pas de virgules
echo "${a[0]}"    # x
echo "${#a[@]}"   # 3 : nombre d'éléments
echo "${#a[2]}"   # 3 : longueur de "z z"
```

`${a[@]}` nu subit le découpage en mots : il rend deux mots ici et trois pour `a=("un
deux" trois)`. `"${a[@]}"` garde chaque élément entier, c'est la seule forme à employer
quand un élément peut contenir un espace. `${a[*]}` joint les éléments avec le premier
caractère de `IFS`, et `"${a[*]}"` en fait un seul mot.

## Une variable traverse trois frontières

```bash
v=1
(v=2; echo $v)    # 2, puis la parenthèse se ferme
echo $v           # 1

f() { v=2; }      # sans local, v est modifiée pour de bon
f; echo $v        # 2

x=1
bash -c 'echo $x' # ligne vide : x n'est pas exportée
```

Un sous-shell `( ... )` et la substitution `$( ... )` héritent de tout et ne rendent rien.
Une fonction partage les variables du shell, sauf celles déclarées `local`. Un processus
enfant ne reçoit que l'environnement : `export x`, ou `x=1 cmd` pour une seule commande.

`readonly v=1` gèle la variable : l'assignation suivante affiche une erreur et **ne change
pas la valeur**, le script continue avec `v=1`. Une variable de boucle `for v in ...` est,
elle, une assignation ordinaire.

## À retenir

- `v=1`, jamais `v = 1` ;
- `[ "$v" = x ]`, les espaces autour du `=` sont obligatoires dans un test ;
- `${v}suffixe` dès que le nom doit finir ;
- `-` remplace, `:-` remplace aussi quand c'est vide, `:=` en plus l'assigne ;
- `#` et `##` coupent devant, `%` et `%%` coupent derrière, `//` remplace partout ;
- `"${a[@]}"` pour les tableaux, toujours cité ;
- `export` pour traverser une frontière de processus.
