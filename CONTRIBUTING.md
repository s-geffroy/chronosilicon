# Contribuer à CHRONOSILICON

Merci de votre intérêt. Le projet suit des règles strictes de traçabilité : aucune donnée, mesure ou distribution n'est inventée (directive R1 v2.0 §5, `docs/directives/`). Les choix de qualification sont décrits dans ADR-0005, ADR-0009, ADR-0012 et ADR-0014 (`docs/adr/`).

## Données

**Aucune valeur sans source consultée.** Chaque valeur porte :
- une URL ou un DOI ;
- un localisateur précis (page, tableau, section) ;
- un extrait littéral court ;
- une date d'accès ;
- la licence ou les conditions de la source ;
- ses conditions de validité : modèle, version, configuration, protocole.

**Type de provenance.** Il y en a six. Le type est indépendant du statut de vérification (`pending`, `qualified`, `contested`, `rejected`).

| Type | Quand l'utiliser |
|---|---|
| `measured` | Mesure publiée par une étude, avec un protocole écrit (champ `protocol`). |
| `documented` | Valeur publiée par un constructeur, une norme, un organisme ou un ouvrage de référence. |
| `calculated` | Dérivée par le projet à partir de valeurs sourcées, avec une formule et des entrées. Un oracle de `tests/calculated-values.test.ts` la recalcule, bornes comprises. |
| `estimated` | Estimation annoncée comme approximative par la source. |
| `conventional` | Durée fixée par une règle, une norme ou une recommandation (ADR-0012). |
| `illustrative` | Ordre de grandeur indicatif, **sourcé et toujours accompagné de sa plage** ; signalé comme tel dans l'interface (ADR-0012). |

**Plages.** Toute valeur qui a une borne (`low` ou `high`) doit dire dans `data/editorial/ranges.json` :
- ce qu'est la plage : plage de la source, variation, incertitude, arrondi, extrêmes d'un échantillon, définitions différentes, borne unilatérale ;
- ce qu'est la valeur affichée : chiffre publié, médiane, moyenne, milieu, borne basse ou haute, valeur typique.

Le build échoue sinon (ADR-0014).

**Dispersion publiée.**
- Un « ± », un écart-type, une erreur-type ou un intervalle de confiance va dans `uncertainty` (ADR-0009), avec la formulation exacte de la source.
- Si la source ne dit pas ce que représente le « ± », utilisez `unspecified-plus-minus`. Une erreur-type exige n.
- Les percentiles publiés vont dans `statistics`, avec n. Si la source ne publie pas n, il reste `null` et `sampleCountNote` l'explique.
- Un min/max n'est pas un intervalle de confiance.

**Droits.** Ne copiez jamais un document dont la redistribution n'est pas permise : référencez-le. Les textes que vous écrivez (conditions, notes) doivent être des formulations originales : la politique PUB-1 bloque toute reprise de six mots ou plus d'un texte tiers retenu.

**Données contradictoires.** Elles sont conservées avec le statut `contested`, pas supprimées.

### Ajouter une valeur, pas à pas

1. **Extraction.** Créez un fichier `data/raw/m00-AAAA-MM-JJ-<lot>.json`. Le préfixe `m00-` est obligatoire : `curate` refuse tout autre nom. Suivez `schemas/raw-extraction.schema.json` : `sources` + `items`, avec la citation, le localisateur et les conditions en FR et en EN. Prenez modèle sur les fichiers existants.
2. **Contrôle du fichier** : `sudo appctl run node npm run contribute:check -- data/raw/<fichier>.json`.
3. **Vérification.** Une vérification indépendante produit `data/raw/verify-AAAA-MM-JJ-<lot>.json`, avec un verdict par valeur : `confirmed`, `confirmed_with_fix`, `mismatch`, `unreachable` ou `inadequate`.
   - Le mainteneur relit chaque citation dans la source (contrôle proportionné, ADR-0012).
   - Seul `confirmed`, avec ou sans correctif, qualifie une valeur.
4. **Empreintes.** `data/raw/` est immuable une fois commité. Ajoutez les deux fichiers à `data/raw/MANIFEST.sha256` (`cd data/raw && sha256sum <fichiers> >> MANIFEST.sha256`). Un fichier déjà commité ne se modifie jamais : une correction passe par l'étape 5.
5. **Décisions** (facultatif). Les corrections motivées vont dans `data/curated/decisions.json` : statut, `patch` (clés déclarées dans `schemas/decisions.schema.json`), `reason`. Les métadonnées de source (permalien, langue) vont dans `sourcePatches`.
6. **Curation** : `npm run curate`. Ce script régénère `data/curated/*` et `data/sources/sources.json`. N'éditez jamais ces fichiers à la main : `validate:data` le détecte.
7. **Rattachements éditoriaux.**
   - Univers supplémentaires : `data/editorial/universes.json`.
   - Sens des plages : `data/editorial/ranges.json`.
   - Descriptions courtes FR/EN des phénomènes : `data/editorial/descriptions.json` (formulation originale, sans chiffre : les valeurs restent dans les mesures sourcées ; PUB-1 s'applique).
   - Exemples et repères des héros : `apps/web/src/lib/landmarks.ts`, gardés par un test.
8. **Politique de publication PUB-1.** `npm run build:data` échoue tant qu'un passage cité ou repris d'une source non ouverte n'a pas de décision. Pour en décider :
   1. `npm run publication:findings` écrit les constats ;
   2. `python3 -I scripts/draft-text-decisions.py` propose les décisions par règle ;
   3. les décisions au cas par cas s'ajoutent dans la table `REVIEW` du script ;
   4. le mainteneur relit `data/publication/text-decisions.json`.
9. **Corpus et contrôles.** Lancez `npm run build:data`, `npm run validate:data`, puis `npm run check` et `npm run test:e2e`.

Un exemple complet se trouve dans `data/raw/m00-2026-12-01-R1-J_review_corrections.json` et `verify-2026-12-01-R1-J.json`. On y voit trois valeurs, leurs sources et leurs verdicts.

## Code

- TypeScript strict, fonctions pures pour les calculs, aucune requête réseau à l'exécution, aucun secret (`npm run secret:scan`).
- `npm run check` et `npm run test:e2e` doivent passer. La CI (`ci.yml`) est le contrôle de livraison unique et bloquant.
- Les changements structurants demandent une décision du mainteneur ; les choix mineurs se documentent dans une ADR (`docs/adr/`).
- Les textes visibles s'écrivent en FR et en EN dans `apps/web/src/lib/i18n.ts`. Une clé manquante fait échouer le typage. Les pluriels s'écrivent `{n|singulier|pluriel}`.

## Pull requests

Décrivez ce qui change et les tests exécutés, avec leurs résultats. Les PR de données passent par une revue du mainteneur avant fusion.

Ce document est sous CC BY 4.0. Le code des contributions est accepté sous Apache-2.0.
