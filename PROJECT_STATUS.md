# PROJECT_STATUS — CHRONOSILICON

Mise à jour : 2026-12-02. Référence canonique : GitHub `s-geffroy/chronosilicon`. Directive en vigueur : R1 = C (ADR-0012), directives R1 v2.0 et v2.1 (`docs/directives/`). Les états antérieurs (portes, audits, remédiations) sont dans `docs/archives/PROJECT_STATUS_2026-11-27_avant-R1.md`.

## En ligne

- **Site** : https://s-geffroy.github.io/chronosilicon/ sert **`4fc83ee`** (application 0.2.0, corpus 0.4.0+5648ab6d49cd), publié par l'utilisateur le 2026-12-02 en avance rapide de `main` depuis `64167b9`. Il contient les corrections de la revue du 2026-12-01 et le lot Q1.
  - Run Pages 46864125198 en succès (build, deploy, verify) ; CI 46864125132 en succès.
  - Vérifié le 2026-12-02 : `version.json` égal à `4fc83ee` ; HTTP 200 sur l'accueil, `fr/timeline/`, `en/timeline/`, `data/corpus.json` (395 valeurs), `data/corpus.csv`, `sitemap.xml` et `og-image.png` ; une valeur du lot (marée M2) trouvée par la recherche dans le navigateur, sans erreur ni avertissement dans la console.

## Lot Q1 : 40 valeurs (branche `lot-q1-40`, publié le 2026-12-02)

- **Décision** : répartition Q1 validée par l'utilisateur le 2026-12-02 (Share Memory, dossier Communications du projet), selon les priorités R1 v2.1.
- **Données** : `data/raw/m00-2026-12-02-R1-K_lot_q1.json` et `verify-2026-12-02-R1-K.json`, 40 sources ; 16 candidats écartés, motivés dans `excluded`.
- **Corpus** : 395 valeurs publiées. Étiquettes d'univers (un phénomène peut en avoir plusieurs) : informatique 218, vie quotidienne 39, physiologie 36, biologie 32, astronomie 30, histoire et géologie 25, nature 18, transports 18, physique 17, cognition 16, chimie 12, industrie 9.
- **Limites** : six des dix valeurs de vie quotidienne sont réglementaires ou des recommandations ; les descriptions courtes des phénomènes restent vides (champ `description` non alimenté par la curation).

## Revue du 2026-12-01 et corrections (branche `revue-corrections`, publiée le 2026-12-02)

- **Revue** : `docs/revue-2026-12-01.md`, conduite par 12 agents, avant la diffusion publique.
- **Corrections** : faites en lots sur `revue-corrections`, chaque lot poussé et validé par la CI. Décisions dans l'ADR-0014.
  - **Interactions** : historique de la fiche, Safari, zoom hors fenêtre.
  - **Garde-fous PUB-1** et chaîne de données : dérive de curation, schémas des décisions et du corpus, oracles des bornes.
  - **Affichage** des nombres et de la provenance ; contrastes.
  - **Accessibilité**, premier écran mobile et performance.
  - **Contenu** :
    - record d'attoseconde (18 as) ;
    - plus ancien crâne d'*Homo erectus* ;
    - record du marathon homologué ;
    - réserves en français.
  - **Sens des 102 plages** (`data/editorial/ranges.json`).
  - **Pages statiques indexables** et données ouvertes.
  - **Exploitation** : CSP, vérification automatique après déploiement, contrôle des secrets, conteneur durci.
  - **Documentation** : directives dans `docs/directives/`, ADR amendées, `CONTRIBUTING`, `RUNBOOK`, licence OFL des polices.
- **Versions** : application 0.2.0, schéma 1.1.0, corpus 0.4.0.
- **Corpus** : 355 valeurs publiées, 237 sources (212 qualifiées).
- **Contrôles** exécutés dans le conteneur outil, sur l'état de la branche : lint (avec règles typées), typecheck, `validate:data`, `secret:scan`, environ 390 tests unitaires, build et `publication:check`, et la suite e2e complète sur l'artefact (plus de 250 tests sur 4 navigateurs).
- **Reste à faire** : la publication et les actions du propriétaire listées dans `NEXT_ACTIONS.md`.

## Publié : espaces redessinés (`64167b9`)

- Convertisseur, architecture, observateurs, simulation, immersion, comparaison, laboratoire et à propos ont été redessinés dans l'esprit de chaque style.
- Tests : 342 unitaires, 126 e2e.

## Publié : identité visuelle (ADR-0013)

- Trois styles au choix : Signal d'horloge par défaut, Ruban spectral, Strates géologiques. Chacun a son héros construit à partir du corpus, ses polices auto-hébergées et sa palette, avec un contraste AA vérifié.
- Tests : 342 unitaires et 124 e2e, dont axe sur les trois styles et sur mobile.

## Publié : R1 v2.1 (branche `editorial-r1c`)

- **Atlas transversal**. Douze univers, avec une projection éditoriale qui permet plusieurs univers par phénomène, sans dupliquer de mesure. Nouveaux domaines : biologie, astronomie, industrie, vie quotidienne, chimie, cognition, transports, nature, géologie. Provenances `conventional` et `illustrative`, signalées dans l'interface.
- **Chronologie universelle** de 10⁻¹⁸ à 10¹⁸ s :
  - treize bandes cliquables ;
  - zoom par décennie, et fenêtre étendue quand une valeur l'exige (temps de Planck) ;
  - recherche FR/EN ;
  - filtre multi-univers, avec un état partageable dans l'URL ;
  - double échelle : physique en haut, subjective en bas ;
  - légende, et vue tableau conservée.
- **Comparaisons entre univers**, calculées à partir du corpus : cycle et battement de cœur, RAM et réflexe, réseau et marathon, lumière de Mars et match de football, sommeil et âge de la Terre.
- **Sous-titre** « An Open Atlas of Time », signature, bandeau « prototype expérimental ».
- **Corpus publié** : 279 valeurs qualifiées, dont 41 nouvelles hors informatique : physique, astronomie, biologie, physiologie, industrie, vie quotidienne. Chacune a été vérifiée contre sa source par le mainteneur. Deux doublons ont été écartés ; une valeur reste en attente (saccade, source primaire non lue).
- **Contrôles** : 324 tests unitaires, 116 e2e sur l'artefact, `publication:check` OK, `audit:gate` OK.

## Publié : lot 2 (traitement des limites)

- **Lot 2** : 43 valeurs supplémentaires, vérifiées contre leurs sources (curl, pdftotext, API Europe PMC, navigateur).
  - **Chimie et physique ultrarapide** : impulsion attoseconde record, unité atomique de temps, vibration O–H de l'eau, rupture de liaison (Zewail), isomérisation du rétinal, photosynthèse, enzymes.
  - **Nature** : orage, Old Faithful, Methuselah, séquoia, colibri, monarque, cyclone Freddy.
  - **Transports** : ISS, Apollo 11, Concorde, TGV Paris–Lyon (open data SNCF), métro 14, rotation d'un 737.
  - **Histoire et géologie** : extinction K-Pg, Cambrien, Mésozoïque, dernier maximum glaciaire, plus vieux zircon, *Homo sapiens*, Grande Pyramide, cunéiforme, Bible de Gutenberg.
  - **Cognition** : mémoire iconique, mémoire à court terme, clignement attentionnel, fixation de lecture, saccade (source primaire), tour de parole.
  - Une valeur est en attente (Chem Rev inaccessible) et l'ancienne saccade (Wikipédia) est remplacée.
- **Corpus** : 322 valeurs qualifiées. Les 12 univers sont tous représentés, avec 5 à 25 valeurs chacun hors informatique.
- **Unité attoseconde** (`as`) ajoutée.
- **Deux comparaisons de plus** : réseau et TGV, impulsion attoseconde et cycle. La fiche affiche les univers de la valeur.
- **ESLint 10.15.0** appliqué : 7 avis modérés au lieu de 8, en développement seulement.

## Publié : lot 3

- **Interface** :
  - entrée guidée « Et si chaque cycle d'un processeur à 4 GHz durait une seconde ? », calculée à partir du corpus et de la fréquence ;
  - libellés de bandes courts sur mobile ;
  - 4 comparaisons affichées, les autres sur demande.
- **Lot 3, temps profond (14 valeurs)** : vibration C–H (10⁻¹⁴ s), cycles glaciaires, dernière inversion magnétique, *Homo erectus*, Lucy, outils de Lomekwi, Terres boules de neige, collision himalayenne, dislocation de la Pangée, grande oxydation, premières traces de vie, âge de la Lune, durée de vie du Soleil.
- **Lot 3, quotidien et physiologie (11 valeurs publiées sur 16)** :
  - publiées : trajet domicile-travail (États-Unis), repas (France, INSEE), sommeil recommandé (CDC), activité physique recommandée (OMS), année scolaire, transit digestif, cycle du cheveu, renouvellement de la peau, plaquettes, nidation ;
  - publiées aussi : 4 valeurs de l'enquête BLS (sommeil, repas, télévision, travail), vérifiées sur la copie du tableau 1 fournie par l'utilisateur, le site du BLS refusant l'accès (403) ;
  - écartée comme contestée : la durée de vie des neutrophiles.
- **Corpus** : 353 valeurs qualifiées, dont un porte-conteneurs Shanghai–Rotterdam et un vol Paris–New York lus sur des horaires copiés par l'utilisateur. Les décennies 10⁻¹⁴, 10¹³, 10¹⁴ et 10¹⁶ s sont désormais remplies.

## Contrôle de livraison

- **Contrôle unique et automatisé** : la CI (`ci.yml`), et `scripts/run-gate.sh` en local.
- **Exception de sécurité** : GHSA-g3hv-75wg-m249, outils de lint, en développement seulement ; elle expire le **2027-01-31**.
- **PUB-1** reste en vigueur pour les extraits tiers (ADR-0011).
