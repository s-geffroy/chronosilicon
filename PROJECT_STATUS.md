# PROJECT_STATUS — CHRONOSILICON

Mise à jour : 2026-11-27. Référence canonique : GitHub `s-geffroy/chronosilicon`. Directive en vigueur : R1 = C (ADR-0012), directives R1 v2.0 et v2.1. Les états antérieurs (portes, audits, remédiations) sont dans `docs/archives/PROJECT_STATUS_2026-11-27_avant-R1.md`.

## En ligne

- **Site** : https://s-geffroy.github.io/chronosilicon/ sert **`b7cb5e8`**, avec l'identité visuelle en trois styles (ADR-0013), 353 valeurs et 12 univers. Publié le 2026-12-01 par l'utilisateur ; run Pages 46656569955 en succès.
- **Vérifié après déploiement** : fichiers servis identiques à une reconstruction, polices servies depuis le site, PUB-1 OK, les trois styles parcourus sans erreur de console. Bilans : `docs/publication/R1/BILAN_2026-12-01_identite.md` et `BILAN_2026-12-01.md`.

## En cours : branche `design-spaces`

- Les autres espaces sont redessinés dans l'esprit de chaque style (ADR-0013, amendement).
- Tests : 126 e2e ; axe passe sur 4 espaces × 3 styles.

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
