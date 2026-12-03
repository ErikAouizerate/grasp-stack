# Traitement de texte

`cut`, `sed`, `tr`, `sort`, `uniq`, `grep` et `awk` remplacent un script entier — à condition de
connaître leur valeur par défaut. C'est là que tout se joue.

## `cut` : les champs commencent à 1

```bash
printf 'root:x:0:0:root:/root:/bin/sh\n' | cut -d: -f2
printf 'a:b:c\n' | cut -d: -f2-
printf 'a:b:c\n' | cut -d: -f1,3
printf 'abcdef\n' | cut -c1-3
```

| Écriture | Résultat |
|---|---|
| `-d:` | le séparateur ; par défaut, la tabulation |
| `-f2` | deuxième champ |
| `-f2-` | du deuxième jusqu'à la fin |
| `-f1,3` | premier et troisième |
| `-s` | jette les lignes sans séparateur |

Il n'y a pas de champ 0 : `cut` compte comme un humain. Sans `-s`, une ligne sans séparateur sort
entière, ce qui laisse croire que le découpage a marché.

## `sed` : une substitution, pas toutes

```bash
printf 'aa\n' | sed 's/a/b/'            # ba
printf 'aa\n' | sed 's/a/b/g'           # bb
printf 'ab\ncd\nef\n' | sed -n '2p'     # cd
printf 'ab\ncd\nef\n' | sed '2d'        # ab, ef
```

`g` compte par ligne, pas par fichier : `sed 's/a/b/'` remplace la première occurrence de chaque
ligne, et sur mille lignes, c'est mille remplacements. `-n` coupe l'impression automatique ; sans
lui, `2p` imprime tout **et** la ligne 2 en double.

## `sed -E` : les motifs étendus

```bash
printf 'ab\n' | sed -E 's/(a)(b)/\2\1/'        # ba
printf 'ab\n' | sed 's/\(a\)\(b\)/\2\1/'       # ba, mêmes groupes, échappés
printf 'chat\n' | sed -E 's/chat|chien/animal/'
```

Sans `-E`, les parenthèses et la barre sont des caractères ordinaires : il faut un backslash par
opérateur, `\(`, `\)`, `\|`. Avec `-E`, ce sont des opérateurs, et `\1`, `\2` citent les groupes dans
le remplacement.

## `tr` : caractère par caractère

```bash
printf 'aB\n' | tr 'a-z' 'A-Z'     # AB
printf 'a b\n' | tr -d ' '         # ab
printf 'a   b\n' | tr -s ' '       # a b
```

| Option | Ce qu'elle fait |
|---|---|
| aucun | remplace chaque caractère de l'ensemble |
| `-d` | supprime les caractères de l'ensemble |
| `-s` | écrase les répétitions en une |

`tr` n'a pas de notion de motif ni de mot : `tr 'ab' 'x'` transforme `a` **et** `b` en `x`, et un `.`
ou un `*` est un caractère comme un autre. `-s` et `-d` se ressemblent et ne font pas la même chose.

## `sort` : du texte, pas des nombres

```bash
printf '9\n10\n' | sort                  # 10 puis 9
printf '9\n10\n' | sort -n               # 9 puis 10
printf 'a:10\nb:9\n' | sort -t: -k2 -n   # b:9 puis a:10
printf 'b\na\nb\n' | sort -u             # a, b
```

Par défaut `sort` compare octet par octet : `1` passe avant `9`, donc `10` avant `9`.

| Besoin | Option |
|---|---|
| ordre numérique | `-n` |
| trier sur un champ | `-k2` avec `-t:` |
| sans doublons | `-u` |
| ordre inverse | `-r` |

Sans `-t:`, le champ 2 n'existe pas : le séparateur par défaut est le blanc, et `-k2 -n` compare la
ligne entière.

## `uniq` : le voisin, rien d'autre

```bash
printf 'a\nb\na\n' | uniq -c             # 1 a, 1 b, 1 a
printf 'a\nb\na\n' | sort | uniq -c      # 2 a, 1 b
printf 'a\nb\na\n' | sort | uniq -d      # a
printf 'a\nb\na\n' | sort | uniq -u      # b
```

`uniq` ne compare qu'avec la ligne précédente : sans `sort` en amont il ne voit aucun doublon. `-c`
compte, `-d` ne garde que les valeurs répétées, `-u` que les valeurs uniques, et le compte sort en
premier champ, aligné par des espaces.

## `grep` : compter, inverser, tester

| Commande | Ce qu'elle donne |
|---|---|
| `grep -c a f` | nombre de **lignes** qui contiennent `a` |
| `grep -o a f \| wc -l` | nombre d'**occurrences** |
| `grep -v a f` | lignes qui ne contiennent pas `a` |
| `grep -q a f` | rien, seulement `$?` |
| `grep -n a f` | la ligne, précédée de son numéro |

`-q` ne touche pas à stdout : `if grep -q a f; then` teste le code de retour. Attention, `grep -c`
affiche `0` **et** sort en 1 quand rien ne correspond : le compte est bon, le statut est un échec.

## `awk` : colonnes et totaux

```bash
printf 'a:b\n' | awk -F: '{print $2}'                 # b
printf '1\n2\n3\n' | awk '{s+=$1} END {print s}'      # 6
printf '' | awk '{s+=$1} END {print s+0}'             # 0
```

`-F:` fixe le séparateur d'entrée. Une ligne sans séparateur n'a qu'un champ : `$2` est vide, donc
`print $2` sort une ligne vide. Dans `END`, une variable jamais additionnée n'est pas `0` mais une
chaîne vide : `{s+=$1} END {print s}` sur une entrée vide affiche une ligne vide, `s+0` affiche `0`.

## Têtes et queues

```bash
head -n 3 f              # les trois premières lignes
tail -n 2 f              # les deux dernières
tail -n +2 f             # tout sauf la première
head -n 3 f | tail -n 1  # la troisième ligne
```

`tail -n +2` saute un en-tête : le `+` compte depuis le début, alors que `tail -n 2` donne les deux
dernières lignes. Deux commandes qui se ressemblent et ne répondent pas à la même question.

## Le réflexe

| Besoin | Outil |
|---|---|
| un champ | `cut -d: -f2` |
| une substitution | `sed 's/a/b/g'` |
| un caractère de trop | `tr -d`, `tr -s` |
| un ordre, un dédoublonnage | `sort`, `sort -u` |
| un compte par valeur | `sort \| uniq -c` |
| des lignes, pas des occurrences | `grep -c` |
| un total | `awk` |
