# herdr-project-actions

Mod [Herdr](https://herdr.dev) qui ajoute des boutons d'actions sur le projet du terminal actif dans la barre d'état, en bas à droite.

- **GitLab / GitHub / Git** ouvre la page du dépôt dans le navigateur. Le libellé et l'icône suivent l'hôte du remote `origin`. Le bouton est caché si le dossier n'a pas de remote `origin`.
- **VSCode** ouvre le projet dans VSCode : la racine du dépôt git, ou le dossier courant s'il n'est pas dans un dépôt.

Les boutons suivent le terminal qui a le focus et se mettent à jour en moins de 2 secondes quand on change de dossier. Ils sont cachés dans un espace qui roule sur une autre machine.

Le mod lance `git remote get-url origin` et `git rev-parse --show-toplevel` dans le dossier du terminal, puis `xdg-open` (ou `open` sur macOS) pour le dépôt et `code <dossier>` pour VSCode.

## Installation

```sh
git clone git@github.com:pierreboivin/herdr-project-actions.git ~/www/herdr-project-actions
ln -sfn ~/www/herdr-project-actions/mods/project-actions ~/.config/herdr-app/mods/project-actions
herdr-app check ~/.config/herdr-app/mods/project-actions
```

Les layouts livrés avec Herdr sont remplacés à chaque démarrage. Pour placer les boutons, il faut donc cloner `main` :

```sh
herdr-app do layout.clone '{"name":"main","as":"main-docker"}'
```

Dans le layout cloné, remplacer le bloc `"id": "status"` par une rangée qui contient la barre d'état et les boutons :

```json
{ "id": "status-row", "type": "row", "size": { "px": 28 }, "resizable": false, "children": [
  { "id": "status", "type": "block", "size": { "weight": 1 }, "content": { "mod": "workspace-status" } },
  { "id": "project-actions", "type": "block", "size": { "px": 190 }, "content": { "mod": "project-actions" } }
] }
```

Si la rangée existe déjà (par exemple avec [herdr-dockers](https://github.com/pierreboivin/herdr-dockers)), ajouter seulement le bloc `project-actions` dans ses `children`. Élargir le bloc à chaque nouveau bouton.

## Ajouter un bouton

Les boutons sont dans le tableau `ACTIONS` de `mods/project-actions/main.js`. Chaque entrée reçoit le projet (`{ root, repo }`) et retourne `{ id, icon, label, tooltip, run }`, ou `null` si le bouton ne s'applique pas à ce projet. Les icônes sont des SVG d'une seule couleur, placées dans le dossier du mod.

Si un changement à `main.js` n'apparaît pas à l'écran, le bloc affiché n'a pas rechargé le module. Changer les `props` du bloc dans le layout, ou redémarrer Herdr, le fait repartir.

## Après une mise à jour de Herdr

Le mod reste en place : ce n'est pas une copie d'un mod livré. Le layout cloné ne reçoit pas les changements que Herdr apporte au layout `main`. Si `main` change, il faut le cloner de nouveau et refaire le remplacement ci-dessus.

## Icônes

`git.svg`, `github.svg`, `gitlab.svg` et `vscode.svg` viennent de [Simple Icons](https://simpleicons.org) (CC0). Les marques appartiennent à leurs propriétaires.
