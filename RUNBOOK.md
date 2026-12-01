# RUNBOOK — exploitation de CHRONOSILICON

Le site est statique et servi par GitHub Pages. Il n'y a ni serveur, ni base de données, ni secret. Publier, c'est faire avancer `main` ; le workflow `pages` construit, teste, déploie puis vérifie.

## Vérifier une publication

1. Dans l'onglet **Actions**, le run `pages` du commit doit être vert, jusqu'au job `verify` inclus.
2. Le job `verify` contrôle automatiquement :
   - que `version.json` sert le commit ;
   - que les URL suivantes répondent : `fr/timeline/`, `en/timeline/`, `data/corpus.json`, `data/corpus.csv`, `sitemap.xml` et `og-image.png`.
3. À la main, ouvrez dans un navigateur les espaces touchés par le lot, en FR et en EN, et vérifiez qu'aucune erreur n'apparaît dans la console.

## Revenir en arrière (régression publiée)

La règle est de **ne jamais réécrire l'historique** : pas de `--force` et pas de reset de `main` (directive R1 v2.0 §7).

1. Repérez le dernier commit sain : c'est le `commit` de `version.json` avant l'incident, ou le run `pages` vert précédent.
2. Sur une branche, annulez le ou les commits fautifs : `git revert <sha>…`.
3. Poussez la branche et attendez une CI verte.
4. Faites avancer `main` en fast-forward vers cette branche.
5. Vérifiez la publication comme ci-dessus.

Une remise en ligne rapide est possible pendant la correction : dans **Actions > pages**, relancez (**Re-run all jobs**) le run vert du commit sain. Le workflow ne publie que depuis `main`, donc ce n'est utile que si `main` pointe encore sur ce commit.

## Si `audit:gate` bloque une publication

Une nouvelle vulnérabilité, ou une exception arrivée à expiration (`security/audit-exceptions.json`), fait échouer `pages` avant le déploiement. **On ne contourne pas le contrôle.** On choisit l'une de ces voies :

- mettre à jour la dépendance (`npm update <paquet>` dans le conteneur outil, puis `npm run check`) ;
- si l'avis ne concerne pas le site publié (outil de développement seul), ajouter une exception **datée et motivée** dans `security/audit-exceptions.json`, selon `SECURITY.md`, puis repasser par la CI.

Le site déjà en ligne reste servi tant qu'aucun nouveau déploiement n'aboutit.

## En cas d'échec du workflow

- Lire d'abord l'onglet Actions : quel job, quelle étape.
- Si l'étape `test:e2e` échoue, le rapport Playwright est joint au run, sous l'artefact `playwright-report`.
- Ne pas modifier le contenu avant d'avoir compris la cause (CLAUDE.md).
- Réglage Pages : **Settings > Pages > Source = GitHub Actions**. Ne jamais revenir à « Deploy from a branch ».

## Actions réservées au propriétaire du dépôt

- Protection de `main` : interdire le force-push et la suppression, exiger la vérification `ci`.
- Signalement privé de vulnérabilités : Settings > Code security.
- Suppression des branches anciennes (`develop`, branches de lots).
- Pose d'un tag de version (`v0.2.0`).
