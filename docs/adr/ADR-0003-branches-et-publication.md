# ADR-0003 : Branche `develop` et publication conditionnée aux portes

- Statut : accepté (décision utilisateur du 2026-11-26)
- Contexte : le dépôt `s-geffroy/chronosilicon` est public, et un push sur `main` publie immédiatement (CS-13 : pas de statut « V1 publiée » sans G1).
- Décision :
  - Le travail est poussé sur `develop`. Le workflow `ci.yml` valide toutes les branches, sans déployer.
  - `pages.yml` ne se déclenche que sur `main`. Il rejoue les contrôles bloquants avant de construire et de déployer.
  - La fusion `develop` → `main` se fait en fast-forward, sans `--force`, et seulement après un rapport de porte PASS.
- Prérequis manuel du propriétaire : Settings > Pages > Source = GitHub Actions.
- Vérification de publication :
  - run `pages` terminé en succès (API publique GitHub) ;
  - HTTP 200 sur l'URL ;
  - `version.json.commit` égal au SHA poussé ;
  - parcours inspecté dans un navigateur.

## Amendement du 2026-12-01 (revue) : remplacé par la directive R1 v2.0 §7

- Statut : **remplacé** pour le flux de branches. La directive R1 v2.0 §7 (docs/directives/) s'applique depuis le 2026-11-27.
- Flux actuel :
  - chaque lot est développé sur sa propre branche (par exemple `revue-corrections`) ;
  - la CI (`ci.yml`) le valide ;
  - `main` avance ensuite en fast-forward, sans `--force`, après une CI verte.
- Il n'y a plus de rapport de porte : le contrôle de livraison unique est la CI.
- `develop` n'est plus utilisée. Elle est figée à `7f519ef` (AUDIT-01) et conservée comme archive ; sa suppression reste une décision du propriétaire.
- La vérification après publication est automatisée par le job `verify` de `pages.yml` : `version.json` doit être égal au commit, et les pages statiques, les données, le sitemap et l'image doivent répondre. Un passage dans un navigateur reste conseillé pour les fonctions touchées.
