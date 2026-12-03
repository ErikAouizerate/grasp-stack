# Pipes et redirections

`|` branche la sortie d'une commande sur l'entrée de la suivante, `>` fait la même chose vers un
fichier. Les deux se lisent de gauche à droite, et c'est exactement là que les scripts se trompent.

## `|` fait tourner les deux côtés en même temps

```bash
cmd1 | cmd2          # stdout de cmd1 -> stdin de cmd2
cmd1 | cmd2 | cmd3
printf 'a\nb\n' | wc -l
```

Un pipe n'est pas une file d'attente : les deux processus démarrent ensemble et le consommateur
lit au fil de l'eau. Dès qu'il s'arrête, le producteur meurt du SIGPIPE :

```bash
yes | head -1        # rend la main tout de suite : yes est tué
```

Cette mort n'est pas une erreur pour `$?` : c'est `pipefail` qui rend l'échec visible, et c'est le
sujet du thème `erreurs`.

## Rediriger les trois flux

| Écriture | Effet |
|---|---|
| `> f` | stdout dans `f`, troncature immédiate |
| `>> f` | stdout à la fin de `f`, crée le fichier |
| `2> f` | stderr dans `f` |
| `2>> f` | stderr à la fin de `f` |
| `< f` | stdin depuis `f` |
| `2>&1` | stderr vers le stdout **du moment** |
| `\|&` | raccourci de `2>&1 \|` |

`>` et `>>` créent le fichier s'il manque : le `touch` en amont ne sert à rien.

## L'ordre des redirections compte

`2>&1` ne dit pas « stderr va sur stdout », il dit « stderr devient une copie du descripteur 1 tel
qu'il est maintenant ». Tout se joue donc de gauche à droite :

```bash
cmd > f 2>&1            # les deux dans f
cmd 2>&1 > f            # stderr sur le terminal, stdout dans f
cmd 2>&1 | grep x       # les deux dans le grep
cmd | grep x 2>&1       # stderr sur le terminal
cmd 2>&1 > /dev/null    # stderr visible, stdout jeté
```

Le deuxième cas surprend parce qu'il ressemble au premier : `2>&1` a copié le terminal, et le `> f`
qui suit ne change plus que la destination de stdout.

## `>` tronque tout de suite

`>` ouvre le fichier avant que la commande tourne :

```bash
sort f > f              # f est vide : sort lit un fichier déjà vidé
sort f > f.new && mv f.new f

for i in 1 2; do echo "$i" > f; done    # f contient 2, pas deux lignes
for i in 1 2; do echo "$i" >> f; done   # deux lignes
```

## `tee` : la sortie servie deux fois

```bash
cmd | tee f | grep x        # f garde tout, le grep filtre ensuite
cmd | tee -a f > /dev/null  # ajoute à f et n'affiche rien
```

`tee` écrit dans `f` puis recopie sur sa propre stdout : le `>` final ne coupe pas l'écriture du
fichier, seulement l'affichage.

## Here-doc

```bash
cat <<EOF
utilisateur : $USER
EOF

cat <<'EOF'
utilisateur : $USER
motif : ^a.*b$
EOF
```

| Délimiteur | Effet |
|---|---|
| `<<EOF` | variables, `$(...)`, retours à la ligne interprétés |
| `<<'EOF'` ou `<<"EOF"` | contenu pris à la lettre |
| `<<-EOF` | tabulations de tête retirées, indentation possible |

Un délimiteur cité est le seul moyen de passer un `$` ou un motif `awk` sans double échappement.

## Here-string

```bash
wc -c <<< ab        # 3 : la chaîne plus un saut de ligne
read -r x <<< "$line"
```

`<<<` évite le `echo "$x" |` et son processus de plus ; il ajoute toujours un saut de ligne final,
ce qui compte dès que l'on compte les octets.

## Substitution de processus

```bash
diff <(sort a) <(sort b)
wc -l < <(cmd)
```

`<(cmd)` est remplacé par un nom de fichier comme `/dev/fd/63` : la sortie de `cmd` se lit comme un
fichier. C'est ce qui donne deux entrées à une commande qui n'en lit qu'une.

| Besoin | Outil |
|---|---|
| une commande lit stdin | `cmd1 \| cmd2` |
| une commande veut un nom de fichier | `<(cmd)` |
| deux entrées pour une même commande | `<(...)` deux fois |

## Compter ce qui sort

```bash
printf 'a\nb' | wc -c   # 3 octets
printf 'a\nb' | wc -l   # 1 ligne : pas de saut final
printf 'a b' | wc -w    # 2 mots
```

`wc -c` compte des octets, pas des caractères ; `-l` compte des sauts de ligne, donc un fichier sans
saut final a une entrée de plus que de lignes.
