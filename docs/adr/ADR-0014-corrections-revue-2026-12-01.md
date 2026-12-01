# ADR-0014 : Choix techniques de la correction de la revue du 2026-12-01

- **Statut :** accepté, le 2026-12-01.
- **Décision de l'utilisateur :** « il faut tout corriger, fais dans l'ordre que tu trouves le mieux ».
- **Origine :** la revue `docs/revue-2026-12-01.md` (12 agents), faite avant la diffusion publique.

## Contexte

La revue a relevé des constats dans trois zones :

- **Visibilité.** Le routage par hash ne laisse qu'une seule page indexable, et le HTML brut est vide.
- **Sens des plages.** `low` et `high` recouvrent une dizaine de significations sous trois libellés.
- **Garde-fous et exploitation.** La chaîne de données manque de garde-fous ; la carte source est publique ; il n'y a ni CSP ni vérification automatique après déploiement.

Les choix ci-dessous sont mineurs au sens de CLAUDE.md : aucun changement de périmètre, de coût, de visibilité ni de licence.

## Décisions

1. **Pages statiques indexables, en plus de l'application.**
   - `scripts/prerender.ts` écrit dans `dist/` une page par espace et par langue, de la forme `fr|en/<espace>/index.html`. Chaque page porte un titre, une description, une URL canonique, des `hreflang` et des balises Open Graph. Elle contient le texte de l'espace ; pour la chronologie, la liste complète des valeurs avec leurs sources.
   - Le script produit aussi `sitemap.xml`. Ces pages renvoient vers la vue interactive.
   - Le routage par hash de l'application ne change pas. Les liens partagés existants restent valides.
   - `robots.txt` n'est pas publié : sur un site de projet GitHub Pages, il serait servi sous `/chronosilicon/` et non à la racine du domaine, où les robots le cherchent. Il resterait donc sans effet.
2. **Données ouvertes servies avec le site.**
   - `data/corpus.json` et `data/corpus.csv` sont produits par `npm run export:data` à partir des mêmes fonctions que l'export de l'application.
   - Ils sont décrits par un JSON-LD `Dataset` sous licence CC0.
3. **Sens des plages.**
   - `data/editorial/ranges.json`, validé par `schemas/ranges.schema.json`, attribue à chaque valeur qui a une borne deux champs : `rangeKind` (plage donnée par la source, variation naturelle, incertitude, arrondi, extrêmes d'un échantillon, définitions différentes, borne unilatérale) et `centralKind` (chiffre publié, médiane, moyenne, milieu, borne basse, borne haute, valeur typique).
   - Le build vérifie la cohérence : une `upper-bound` doit égaler `high`, etc.
   - La fiche affiche le sens de la plage et celui de la valeur affichée.
   - Le classement s'appuie sur les champs de chaque enregistrement. Il a été proposé par un agent statisticien et relu par le mainteneur.
4. **Pas de carte source publique.**
   - `build.sourcemap: false`.
   - Le bundle publié est l'artefact revu et testé. Les cartes restent disponibles en construction locale si besoin.
5. **Politique de sécurité du contenu (CSP) en balise meta.**
   - L'origine propre seule ; le script en ligne est autorisé par son empreinte, calculée au build.
   - `style-src 'unsafe-inline'` est accepté, pour les styles posés par Svelte.
   - `frame-ancestors` est impossible en meta, et GitHub Pages n'envoie pas d'en-tête CSP.
6. **Vérification automatique après déploiement.**
   - Le job `verify` de `pages.yml` compare `version.json` au commit, avec des reprises, puis interroge les pages statiques, les données, le sitemap et l'image de partage.
   - Il n'utilise aucun jeton et ne dispose d'aucune permission d'écriture.
7. **Versions.** Le schéma suit la sémantique classique : un ajout fait monter la mineure.
   - application `0.2.0` ;
   - schéma du corpus publié `1.1.0` : ajouts `universes`, `excerpt`, `withheld`, `language`, `rangeKind`, `centralKind` ;
   - corpus `0.4.0+<empreinte>`.

   Un tag Git (par exemple `v0.2.0`) est une publication : il est laissé au propriétaire.
8. **Journaux des contrôles locaux.**
   - `docs/reports/logs/*/` est ignoré par Git.
   - Les journaux déjà suivis (anciennes portes) restent archivés.
   - La CI conserve ses propres journaux et, en cas d'échec, le rapport Playwright.
9. **Chargement à la demande** des espaces autres que la chronologie, et rendu des lignes par lots. Ils remplacent un `content-visibility` qui faisait bouger le bouton d'export pendant le défilement, ce qui bloquait le clic sur mobile.
10. **Tests d'accessibilité découpés** en un test par vue, dans une page neuve. Les longues séquences d'analyses axe dans une même page dépassaient le délai sous charge et faisaient planter Firefox dans le conteneur ; le plantage a été reproduit aussi sur la version d'origine (64167b9).

## Conséquences

- Chaque build produit 18 pages statiques de plus, et `publication:check` les analyse comme le reste du site.
- Une valeur qui reçoit une borne doit aussi recevoir une entrée dans `ranges.json`, sinon `build:data` échoue.
- **Restent des décisions du propriétaire :**
  - protéger `main` par une règle (pas de force-push ni de suppression, CI requise) ;
  - supprimer les branches anciennes ;
  - activer le signalement privé de vulnérabilités ;
  - poser le premier tag ;
  - choisir un nom définitif et un domaine propre.
