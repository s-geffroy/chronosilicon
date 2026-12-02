# NEXT_ACTIONS — CHRONOSILICON

Backlog court, classé par valeur pédagogique (directive R1 v2.0 §6, v2.1). Mise à jour le 2026-12-02, après la revue `docs/revue-2026-12-01.md`, ses corrections (branche `revue-corrections`) et le lot Q1 (branche `lot-q1-40`).

Archives des versions précédentes de ce backlog :
- `docs/archives/NEXT_ACTIONS_2026-11-27_avant-R1.md` ;
- l'historique Git de ce fichier.

## Publication

1. **Publication faite** le 2026-12-02 (`main` = `4fc83ee`, revue et lot Q1). Prochaine proposition de ChatGPT (`20261202T104044Z_chatgpt_reponse-Q1.md`, Share Memory) : descriptions bilingues des phénomènes, puis un lot centré sur des durées quotidiennes observées, l'industrie et la chimie ; décision de l'utilisateur attendue.
2. **Décisions qui reviennent au propriétaire** (ADR-0014) :
   - protéger `main` ;
   - activer le signalement privé de vulnérabilités ;
   - supprimer les branches anciennes (`develop` et branches de lots) ;
   - poser le tag `v0.2.0` (sur `4fc83ee`) ;
   - choisir le nom définitif et un domaine propre.

## Contenu

3. **Enrichir les univers peu remplis**, par lots équilibrés et sourcés. Le lot Q1 (40 valeurs, 2026-12-02) a suivi la répartition validée ; prochaines cibles : industrie (9), chimie (12), cognition (16), plus de mesures en vie quotidienne (aujourd'hui surtout des durées réglementaires). Réserve de candidats déjà sourcés : `excluded` de `data/raw/m00-2026-12-02-R1-K_lot_q1.json`. Puissance de dix encore vide : 10⁻¹⁸ s.
4. **Descriptions courtes des phénomènes.** Chaîne en place (`data/editorial/descriptions.json`, branche `descriptions-1`) et 30 premières descriptions. Compléter par lots (les 40 valeurs du lot Q1, puis les plus consultées), en formulation originale et sans chiffre.
5. **Suivre les records**, qui évoluent vite : impulsion attoseconde, plus anciens fossiles, record du marathon. La revue du 2026-12-01 en a mis trois à jour.
6. **Plus vieilles traces de vie.** Citer une source primaire sur la formation de Dresser (par exemple Djokic et al. 2017) en plus de Nutman et al. 2016.

## Interface

7. **Comparaisons.** Permettre de choisir les comparaisons dans l'espace Comparaison et d'en ajouter entre univers.
8. **Style.** Rendre le sélecteur de style plus visible, par exemple avec des pastilles et un aperçu.
9. **Daltonisme.** Les douze couleurs d'univers ne peuvent pas toutes rester distinctes en simulation de daltonisme ; l'univers est écrit sur chaque ligne. Envisager un regroupement de teintes par famille.
10. **Texte agrandi.** À 200 % de taille de texte, la valeur d'une ligne peut être tronquée. Le texte complet reste dans la vue tableau et pour les lecteurs d'écran.

## Maintenance

11. **typescript-eslint.** À partir du 2026-12-07, et avant le 2027-01-31 : passer à la version 8.74.0 ou plus, puis retirer les exceptions GHSA-g3hv-75wg-m249 et GHSA-c859-jr93-m5j4 (même chemin, ajoutée le 2026-12-02).
12. **cross-spawn.** Après le 2026-12-12 : revoir l'override `cross-spawn` 7.1.2 (voir `SECURITY.md`).
13. **Droits (questions ouvertes, décision de l'utilisateur)** :
    - une revue humaine de PUB-1 ;
    - le sort des extraits historiques du dépôt (`docs/audits/AUDIT-02/remediation/PUBLIC-CONTENT-OPTIONS.md`).
14. **Search Console.** Après publication, y soumettre `sitemap.xml` (action du propriétaire).
