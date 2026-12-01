# CHRONOSILICON — An Open Atlas of Time

> *Un atlas ouvert des échelles du temps.* « Experience time through the eyes of a processor. » / « Découvrez le temps à travers les yeux d'un processeur. » *Nom provisoire : aucune vérification juridique de marque n'a été faite.*

CHRONOSILICON est un site gratuit, bilingue FR/EN, de vulgarisation interactive des échelles du temps (GitHub Pages, sans backend, sans compte, sans collecte de données). Il compare **sur une même échelle**, de 10⁻¹⁸ à 10¹⁸ secondes, des phénomènes de douze univers : informatique, physique, chimie, biologie, physiologie, cognition, vie quotidienne, transports, industrie, nature, histoire et géologie, astronomie. Le processeur sert de référentiel pédagogique : à 4 GHz, un cycle dure 250 ps et vaut une « seconde subjective ». C'est une convention, pas une perception réelle.

Chaque valeur a une source consultée, un localisateur, un contexte, une unité et une provenance. Les durées conventionnelles et les ordres de grandeur illustratifs sont signalés comme tels. C'est un **prototype expérimental** : les valeurs sont sourcées, mais non certifiées.

- Site : https://s-geffroy.github.io/chronosilicon/. État réel du déploiement : `PROJECT_STATUS.md`.
- Pistes classées par valeur pédagogique : `NEXT_ACTIONS.md`. Historique : `CHANGELOG.md`.
- Directives en vigueur : R1 = C (ADR-0012) et directives R1 v2.0 et v2.1, copiées dans `docs/directives/` (le dépôt fait foi). Décisions d'implémentation : `docs/adr/`. Dernière revue : `docs/revue-2026-12-01.md`.
- Données ouvertes (CC0) : https://s-geffroy.github.io/chronosilicon/data/corpus.json et `corpus.csv`. Version sans script, indexable : https://s-geffroy.github.io/chronosilicon/fr/timeline/.
- Archives historiques, non applicables comme exigences permanentes : conception D1–D18 (`docs/CS-*.md`), portes G0–G5, audits `docs/audits/`.

## Structure

```
apps/web/             application Svelte + Vite (FR/EN), pages statiques générées au build
packages/metrology/   unités SI, dimensions, contrôles numériques
packages/observers/   conversions physique ↔ subjectif (N = f·Δt, ∫f dt, référence)
packages/ontology/    types, invariants, politique de publication PUB-1 (miroir de schemas/)
packages/simulator/   simulation à événements discrets (scénarios, chemin critique)
schemas/              JSON Schema 2020-12 (entrées, décisions, corpus publié)
scripts/              curation, corpus, export, pages statiques, contrôles (PUB-1, secrets, audit)
data/raw/             extractions (m00-*.json) et verdicts (verify-*.json), immuables, SHA-256
data/curated/         dérivé par npm run curate (+ decisions.json, décisions motivées)
data/sources/         registre des sources, dérivé par npm run curate
data/editorial/       projection sur les univers, sens des plages
data/publication/     décisions texte par texte de la politique PUB-1
data/validated/       corpus qualifié publié (dérivé par npm run build:data)
tests/                Vitest (oracles, propriétés, schémas) et Playwright (e2e)
security/             exceptions de sécurité datées
specs/                kit de conception d'origine (archive)
docs/                 directives, ADR, revue, audits et rapports historiques
```

## Procédure reproductible

Les outils tournent dans le conteneur `node` (image `mcr.microsoft.com/playwright:v1.65.0-noble`, Node 26 LTS), identique à la CI (ADR-0002). Sur le VPS :

```sh
sudo appctl run node npm ci
sudo appctl run node npm run check      # lint, types, données, tests unitaires, build
sudo appctl run node npm run test:e2e   # build + preview sous /chronosilicon/, 4 navigateurs
sudo appctl run node npm run curate     # raw + verdicts + décisions -> data/curated
```

Ailleurs, avec Docker :

```sh
docker run --rm -it -v "$PWD":/work -w /work --shm-size=1g mcr.microsoft.com/playwright:v1.65.0-noble sh -c "npm ci && npm run check && npm run test:e2e"
```

Pour un aperçu local sous le chemin de base de Pages : `BASE_PATH=/chronosilicon/ npm run build && npm run preview`.

## Publication

Publier, c'est pousser sur `main` : le workflow `.github/workflows/pages.yml` rejoue les contrôles bloquants, construit, déploie, puis vérifie la version servie (job `verify`). Chaque lot est développé sur sa branche, validé par `ci.yml` (qui ne déploie rien), puis `main` avance en fast-forward, sans force (directive R1 v2.0 §7, ADR-0003 amendée). Retour arrière : `RUNBOOK.md`. Prérequis manuel : **Settings > Pages > Source : GitHub Actions**. Pas de fichier `CNAME` tant que le DNS ne résout pas.

## Licences

- Code original : Apache-2.0 (`LICENSE`).
- Documentation et contenus pédagogiques originaux : CC BY 4.0 (`LICENSES/CC-BY-4.0.txt`).
- Données originales du projet (structure, normalisation, valeurs calculées par le projet) : CC0 1.0 (`LICENSES/CC0-1.0.txt`).
- Contenus tiers (extraits cités, documents sources) : licences et conditions propres, voir `NOTICE` et le registre `data/sources/sources.json`.
- Polices auto-hébergées (Barlow, Barlow Condensed, IBM Plex Mono, Atkinson Hyperlegible, Source Serif 4) : SIL Open Font License 1.1 (`LICENSES/OFL-1.1.txt`).

Citer le projet : `CITATION.cff`. Contribuer : `CONTRIBUTING.md`.
