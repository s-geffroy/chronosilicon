# Matrice exigences → tests

Statut d'une exigence :
- **réalisée** : preuve par un test exécuté ;
- **partielle** ;
- **future**.

Depuis la directive R1 v2.0, le contrôle de livraison unique est la CI (`ci.yml`, puis `pages.yml` et son job `verify`). Les portes G0–G5 sont des archives. Mise à jour : revue du 2026-12-01.

| Exig. | Fonction | Implémentation | Tests | État |
|---|---|---|---|---|
| F01 | Chronologie logarithmique, filtres, fiche scientifique | `Timeline.svelte`, `Sheet.svelte`, `lib/filter.ts` | e2e « timeline: sheet… », « domain filter and table alternative » ; `filter.test.ts`, `url-state.test.ts` | réalisée, publiée |
| F02 | Convertisseur physique/subjectif, fréquence personnalisable (1 Hz à 10¹⁵ Hz) | `Converter.svelte`, `ObserverControl.svelte`, `packages/observers` | `oracle-cs03.test.ts`, `observers.test.ts`, `remediation-01.test.ts`, e2e « converter… » | réalisée, publiée |
| F03 | FR/EN, responsive, accessible, 3 niveaux de lecture | `i18n.ts` (clés typées, pluriels CLDR, typographie française), CSS responsive | `i18n.test.ts`, e2e « FR/EN switch », axe WCAG 2.1 AA par vue et par style, « reading levels… », « changing space moves focus… », « the list of rows can be skipped… » | réalisée, publiée |
| F04 | Comparaison des générations, changement d'observateur | `groups.json`, `observers.json`, `Architecture`, `Comparison`, `Observers.svelte`, `lib/v2.ts` | `v2.test.ts`, e2e « V2 … » | réalisée, publiée |
| F05 | Simulation discrète : dépendances, ressources, contention | `packages/simulator` (dont `scenarioFromDefinition`), `scenarios.json`, `Simulation.svelte` | `simulator.test.ts`, `scenarios.test.ts`, e2e « V3 simulation » | réalisée, publiée |
| F06 | Journal narratif dérivé des événements simulés | `lib/narrative.ts`, `Immersion.svelte` | `narrative.test.ts`, e2e « V4 immersion » | réalisée, publiée |
| F07 | Laboratoire : provenance, mesures, export | `Laboratory.svelte`, `ExportPanel.svelte`, `lib/export.ts` | `export.test.ts`, e2e « exports JSON and CSV », « a filtered export contains exactly the values shown », « V5 laboratory » | réalisée, publiée |
| F08 | URL partageables, export des paramètres et des versions | `url-state.ts`, `app.svelte.ts` (écriture limitée en fréquence, historique de la fiche) | `url-state.test.ts`, `timescale.test.ts` (zoom hors fenêtre), e2e « share link », « closing a sheet does not leave it in the history », « a shared zoom outside the window… » | réalisée, publiée |
| F09 | Publication statique publique, sans compte ni backend | Vite `base`, `pages.yml` (job `verify`), `version.json`, `404.html`, CSP | e2e « loads under the Pages base path… », garde « requests to other origins » sur tous les tests, job `verify` | réalisée, publiée |
| F10 | Chronologie universelle de 10⁻¹⁸ à 10¹⁸ s, 13 bandes, fenêtre étendue (R1 v2.1) | `lib/timescale.ts` | `timescale.test.ts`, e2e « universal chronology… » | réalisée, publiée |
| F11 | Douze univers, filtre multi-univers, recherche, zoom (`u`, `q`, `z`) | `packages/ontology` (`UNIVERSES`), `data/editorial/universes.json`, `lib/filter.ts` | `filter.test.ts` (12 univers peuplés, multi-appartenance, recherche), `schema-enums.test.ts`, e2e « … twelve universes (All + 12 buttons) » | réalisée, publiée |
| F12 | Comparaisons entre univers | `lib/crosscomp.ts`, `CrossComparisons.svelte` | `crosscomp.test.ts`, `landmarks.test.ts`, e2e « cross-universe comparisons… » | réalisée, publiée |
| F13 | Entrée guidée 4 GHz | `GuidedIntro.svelte`, `lib/landmarks.ts` | `landmarks.test.ts`, e2e « guided entry… » | réalisée, publiée |
| F14 | Trois styles (`st`), polices auto-hébergées (ADR-0013) | `styles.css`, `TimeHero.svelte` | e2e « style selector… », « style …: … keeps WCAG 2.1 AA » | réalisée, publiée |
| F15 | Sens des plages et des valeurs affichées ; descriptions courtes des phénomènes | `data/editorial/ranges.json`, `data/editorial/descriptions.json` et leurs schémas | contrôle de cohérence au `build:data`, `descriptions.test.ts`, e2e « reading levels… », « a sheet shows the phenomenon description… » | réalisée (revue 2026-12-01) ; descriptions partielles (30, 2026-12-02) |
| F16 | Pages statiques indexables, sitemap, données ouvertes | `scripts/prerender.ts`, `scripts/export-data.ts` | e2e « static pages… », « open data files are served… » | réalisée (revue 2026-12-01) |

## Contrôles transverses

| Contrôle | Preuve automatisée |
|---|---|
| Sources | `data/raw/verify-*.json`, `scripts/lib/curate.ts`, registre `data/sources/sources.json` |
| Dérivation | `validate:data` rejoue `curate` (dérive de `data/curated` refusée) et `build:data` (corpus à jour) ; `schemas/decisions.schema.json` |
| Dimensions | `schemas/*.schema.json`, `checkInvariants`, `metrology.test.ts`, `data-pipeline.test.ts` |
| Métrologie | invariant « measured ⇒ protocol » ; provenance affichée (forme et légende, dont `estimated`) |
| Statistiques | invariants des statistiques et de l'incertitude (ADR-0009) ; `published-dispersion.test.ts` ; sens des plages (ADR-0014) |
| Valeurs calculées | `calculated-values.test.ts` : oracles des valeurs et des bornes, aucun oracle orphelin, entrées uniques |
| Mathématique | `oracle-cs03.test.ts`, `observers.test.ts` |
| Causalité | `simulator.test.ts`, `scenarios.test.ts`, exécution des scénarios au build |
| Corpus publié | `schemas/corpus.schema.json` vérifié à chaque `build:data` ; corpus non vide |
| Droits des extraits (PUB-1) | `applyPublicationPolicy` (décision inconnue ⇒ caviardage + échec), `schemas/text-decisions.schema.json`, `npm run publication:findings`, `npm run publication:check` (échoue s'il n'analyse rien), `tests/remediation-02-publication.test.ts` |
| Sécurité | `npm run audit:gate`, `security/audit-exceptions.json`, `npm run secret:scan`, CSP, SBOM |
| Reproductibilité | artefact unique (`dist:manifest`, `E2E_PREBUILT=1`), lockfile, image épinglée identique partout (`tooling-consistency.test.ts`), conteneur durci |
