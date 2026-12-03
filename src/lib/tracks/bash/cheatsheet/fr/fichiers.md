# Fichiers et chemins

`find`, `xargs` et `mktemp` décident si ton script survit à une espace dans un nom de fichier. Et les
applets sont ceux de BusyBox : quelques options de GNU n'existent pas.

## `find` : le motif se cite

```bash
find . -name '*.log'           # bash passe le motif tel quel
find . -name *.log             # bash développe avant : find reçoit un ou deux noms
find . -type f -name '*.log'   # les fichiers, pas les dossiers
```

Sans guillemets, c'est bash qui tranche : le motif est remplacé par les noms du dossier courant avant
que `find` démarre. Avec un seul `.log`, ça a l'air de marcher ; avec deux, `find` reçoit deux mots et
la ligne de commande n'est plus la même.

## Type et profondeur

```bash
find . -type f -name '*.log'    # fichiers seulement
find . -type d -name '*.log'    # dossiers seulement
find . -maxdepth 1 -type f      # ce dossier, sans descendre
find . -mindepth 2 -type f      # sous-dossiers seulement
```

`-name` ne regarde pas le type : un dossier nommé `vieux.log` sort de `find . -name '*.log'`, et
c'est `-type f` qui le retire. `-maxdepth` arrête la descente, `-mindepth` écarte les premiers
niveaux : les deux se donnent comme des options, avant les tests.

## Agir sur ce qu'on trouve

```bash
find . -name '*.tmp' -exec rm {} \;     # un rm par fichier
find . -name '*.tmp' -exec rm {} +      # un seul rm, tous les noms
```

| Terminator | Ce que fait `find` |
|---|---|
| `\;` | lance la commande une fois par fichier |
| `+` | regroupe les noms dans une seule commande |

Le `;` s'échappe, sinon bash termine la commande là et `find` reçoit une expression incomplète.
`{}` est remplacé par le chemin trouvé, un fichier à la fois.

## `-print0` et `xargs -0`

```bash
find . -print0 | xargs -0 rm      # « a b.log » reste un seul argument
find . | xargs rm                 # « a b.log » devient a puis b.log
```

`-print0` sépare par l'octet nul et `xargs -0` coupe là : un nom avec une espace survit. Sans `-0`,
`xargs` découpe sur les blancs et retire les guillemets qu'il reconnaît. GNU a `xargs -d` pour
choisir un autre séparateur ; BusyBox ne l'a pas.

## Fichiers temporaires

```bash
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
printf 'x\n' > "$d/travail"
```

`mktemp` rend un nom unique et le crée ; `mktemp -d` crée un dossier. Le `trap ... EXIT` nettoie en
sortant, succès comme échec — le mécanisme lui-même est dans le thème `erreurs`. Sans le trap, un
`exit 1` au milieu du script laisse le dossier derrière lui.

## Noms et chemins

```bash
basename "/a/b.txt"        # b.txt
basename "/a/b.txt" .txt   # b
dirname "/a/b.txt"         # /a
dirname "b.txt"            # .
readlink -f lien           # chemin absolu, liens et .. résolus
```

| Expression | Résultat |
|---|---|
| `basename chemin suffixe` | nom de base, suffixe retiré s'il est là |
| `dirname chemin` | dossier parent, `.` quand il n'y a pas de barre |
| `readlink lien` | la cible telle qu'écrite dans le lien |
| `readlink -f chemin` | chemin absolu, liens résolus |

`readlink` sans `-f` ne résout rien : il recopie le contenu du lien. `-f` accepte aussi un chemin
ordinaire et en rend la forme absolue.

## Copier, déplacer, supprimer

```bash
cp fichier cible        # un fichier
cp -r dossier cible     # un dossier, sinon « omitting directory »
rm -- ./-r              # un nom qui commence par un tiret
```

`cp` sans `-r` refuse un répertoire et sort en erreur : la copie n'a pas eu lieu. Un argument qui
commence par `-` est lu comme une option, même entre guillemets : `rm -- ./-r` et `rm ./-r` désignent
le fichier, `rm "$f"` avec `f=-r` échoue.

## Tailles

```bash
stat -c '%s' f     # taille en octets
stat -c '%n' f     # nom du fichier
du -sh dossier     # place occupée sur le disque
```

`du` compte des blocs, pas des octets : un fichier de quelques octets occupe souvent 4 K à ses yeux.
`stat -c '%s'` donne la taille réelle, fichier par fichier ; c'est aussi ce qui remplace le
`find -printf` de GNU, qui n'existe pas ici.

## BusyBox : ce qui n'existe pas

| Option GNU | Remplacement |
|---|---|
| `find -printf` | `-exec stat -c '%s %n' {} \;` |
| `xargs -d` | `-print0` puis `xargs -0` |
| `grep -P` | `grep -E` |
| `sort --parallel` | rien, `sort` reste mono-processus |

Ces options ne sont pas récentes, elles sont absentes : le script échoue avec `unrecognized option`
au lieu de tourner de travers, ce qui est déjà mieux.
