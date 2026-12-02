# Changelog

Format inspiré de Keep a Changelog. Versionnement sémantique (ADR-0014) : application, schéma du corpus publié et corpus ont chacun leur version. Un tag est posé par le propriétaire à la publication.

*English summary of 0.2.0: pre-release review fixes. Every number is shown exactly as published (no rounding of constants, no "E" notation), with the meaning of each range. Estimated values and one-sided limits are drawn distinctly, with contrast of at least 3:1 in all styles. The page is keyboard and screen-reader friendly, lighter and faster on mobile, has indexable static pages and a sitemap, and serves open data (CC0 JSON/CSV). Updated records: an 18-attosecond pulse (2026), the oldest Homo erectus cranium, and the ratified marathon world record. Safety nets were added: a curation drift check, a corpus schema, a fail-closed publication policy, a CSP, a post-deploy check and a secret scan.*

## [Non publié] — Descriptions des phénomènes (branche `descriptions-1`)

### Ajouté
- Descriptions courtes FR/EN de 30 phénomènes (`data/editorial/descriptions.json`, schéma `descriptions.schema.json`) : repères de l'entrée guidée, comparaisons entre univers et jalons de chaque univers. Elles s'affichent dans la fiche et dans les pages statiques. Rédaction originale, sans chiffre ; contrôlées par PUB-1 et par `tests/descriptions.test.ts`.

## [Publié le 2026-12-02] — Lot Q1 : 40 valeurs (branche `lot-q1-40`, depuis `revue-corrections`)

### Ajouté
- 40 valeurs sourcées selon la décision Q1 de l'utilisateur (2026-12-02, Share Memory), qui applique les priorités de la directive R1 v2.1 :
  - vie quotidienne (10) : double-clic, feu orange, consultation chez un généraliste, passage aux urgences, programme eco d'un lave-linge, restes au réfrigérateur, délai de rétractation, congés payés, permis probatoire, durée de la vie active dans l'UE ;
  - physiologie (8) : complexe QRS, influx de la cheville au cerveau, secousse musculaire, vidange de l'estomac, paroi intestinale, cycle menstruel, remodelage osseux, cellules graisseuses ;
  - cognition (3) : ondes N170 et P300, catégorisation visuelle rapide ;
  - biologie (7) : repliement de la villine, ribosome, ARN messager, phage T4, copie du génome d'E. coli, cycle cellulaire HeLa, Arabidopsis ;
  - chimie, nature (2 chacune) : diffusion d'une protéine, méthane atmosphérique ; séjour de l'eau dans l'atmosphère, marée M2 ;
  - informatique (3) : délai d'élection Raft, maintien TCP, certificats Let's Encrypt ;
  - physique, transports, industrie, histoire, astronomie (1 chacune) : technétium 99m, Perseverance, Boeing 737, guerre de Cent Ans, révolution de Mercure.
- Chaque citation a été relocalisée dans la source consultée le 2026-12-02 ; 5 valeurs calculées ont leur oracle.

### Sécurité
- Nouvel avis GHSA-c859-jr93-m5j4 (minimatch, outil de développement seulement) : exception datée et motivée jusqu'au 2027-01-31, levée avec la mise à jour de typescript-eslint prévue le 2026-12-07.

### Corrigé
- Le contrôle « la citation contient la dispersion » accepte les zéros finaux imprimés par la source (33.0 pour 33).

## [0.2.0] — Publié le 2026-12-02 (`4fc83ee`) — Corrections de la revue du 2026-12-01 (branche `revue-corrections`)

### Ajouté
- Pages statiques indexables par espace et par langue, avec un sitemap.
- Données ouvertes servies avec le site : `data/corpus.json` et `data/corpus.csv`.
- Métadonnées de partage (Open Graph et image), JSON-LD de type `Dataset`.
- Sens de chaque plage et de chaque valeur affichée dans la fiche (`data/editorial/ranges.json`).
- Glossaire des termes techniques dans la fiche ; bouton « Copier le lien de cette fiche ».
- Lien pour passer la liste des valeurs, bouton pour effacer les filtres, fenêtre de zoom annoncée aux lecteurs d'écran.
- Valeurs nouvelles :
  - impulsion attoseconde de 18 as (2026) ;
  - plus ancien crâne d'*Homo erectus* (DNH 134) ;
  - record du monde du marathon homologué.

### Modifié
- **Nombres** : valeurs publiées affichées exactement, sans notation « E » ; pluriels et typographie française ; unités localisées ; valeurs calculées limitées à 4 chiffres significatifs.
- **Provenance** : forme propre pour les valeurs estimées, bornes unilatérales dessinées, palettes d'univers à 3:1 au moins dans tous les styles.
- **Textes** : introduction alignée (10⁻¹⁸ s), « puissances de dix », « processeur » ; convertisseur et architecture expliqués simplement ; simulation avec étapes numérotées ; navigation plus parlante.
- **Contenu** : réserves en français (Lune, Lomekwi, neutron, Mathusalem, Mésozoïque) ; libellés corrigés (mémoire à court terme, année scolaire) ; début d'un événement placé à la borne la plus ancienne ; mesures publiées classées `measured`.
- **Performance** : mises à jour d'état ciblées, espaces chargés à la demande, lignes rendues par lots.

### Corrigé
- Fermer une fiche ne la rouvre plus au retour arrière.
- Plus d'erreur Safari pendant la saisie.
- Un lien avec un zoom hors fenêtre n'affiche plus de chronologie vide.
- Une fréquence absurde ne produit plus de libellés « NaN ».
- Le protocole n'est plus masqué dans la fiche.

### Sécurité et robustesse
- Politique de sécurité du contenu (CSP) ; plus de carte source publique.
- Contrôle des secrets ; conteneur outil durci.
- Vérification automatique de la version servie après déploiement.
- PUB-1 : toute décision inconnue est caviardée et fait échouer le build ; le contrôle du site construit échoue s'il n'analyse rien.
- Contrôles des données : dérive de la curation détectée ; schémas des décisions, des univers et du corpus publié ; oracles des bornes calculées.

## [Publié 2026-12-01, `64167b9`] — Espaces redessinés dans chaque style

### Modifié
- Convertisseur, architecture, observateurs, simulation, immersion, comparaison, laboratoire et à propos prennent la matière de chaque style : résultats, tableaux, chronogramme, journal, avis, contrôles, signature sous les titres (ADR-0013, amendement).

## [Publié 2026-12-01, `b7cb5e8`] — Identité visuelle (ADR-0013)

### Ajouté
- Sélecteur de style : Signal d'horloge (par défaut), Ruban spectral, Strates géologiques. Chaque style a son héros construit à partir du corpus.
- Polices auto-hébergées, sous licence OFL.

### Modifié
- Grille de la chronologie dessinée en CSS : environ 13 000 éléments en moins.
- Libellés de valeur bornés à la largeur disponible ; liens-boutons alignés à gauche.

## [Publié 2026-12-01, `23edcf9`] — R1 lot 3

### Ajouté
- Entrée guidée sur la convention des 4 GHz ; libellés de bandes courts sur mobile ; comparaisons repliables.
- 25 valeurs : temps profond (décennies 10⁻¹⁴, 10¹³, 10¹⁴ et 10¹⁶ s remplies), vie quotidienne et physiologie.

## [Publié 2026-12-01, `23edcf9`] — R1 lot 2

### Ajouté
- 43 valeurs : chimie et physique ultrarapide, nature, transports, histoire et géologie, cognition. Les 12 univers sont représentés.
- Unité attoseconde. Comparaisons « réseau et TGV » et « impulsion attoseconde et cycle ».

### Modifié
- La fiche affiche les univers. ESLint 10.15.0.

## [Publié 2026-11-27, `e48db4e`] — R1 v2.1

### Ajouté
- Atlas transversal des échelles du temps (ADR-0012) : douze univers, une projection éditoriale qui permet plusieurs univers par phénomène, et neuf nouveaux domaines.
- Chronologie universelle de 10⁻¹⁸ à 10¹⁸ s : treize bandes, zoom par décennie, fenêtre étendue si nécessaire, recherche, filtre multi-univers, double échelle physique et subjective, légende. L'état est partageable (`u`, `z`, `q`).
- Comparaisons entre univers, calculées à partir du corpus.
- 41 valeurs hors informatique (physique, astronomie, biologie, physiologie, industrie, vie quotidienne), chacune vérifiée contre sa source.
- Provenances `conventional` et `illustrative` (avec plage), signalées dans l'interface.

### Modifié
- Sous-titre « An Open Atlas of Time » / « Un atlas ouvert des échelles du temps », et signature.
- Durées longues écrites en min, h, j et années ; notation scientifique aux extrêmes : plus de « 1E17 s ».
- Gouvernance simplifiée (directive v2.0) : un contrôle de livraison automatisé unique, et les archives conservées.

## [Publié 2026-11-27, `c2f191e`] — PUBLICATION-01 (tag `publication-01-rc5`)
- Bandeau « prototype scientifique et pédagogique expérimental », section Statut, mention de licence précisée.

## [Non publié] — REMEDIATION-02 (branche `remediation-02`, tag `remediation-02-rc4` ; `rc3` remplacée, CI en échec au lint)

### Corrigé (AUDIT-02)
- AUD02-001 : porte de vulnérabilités à correspondance exacte par avis (`scripts/lib/audit-policy.ts`, exceptions au schéma 2, fixtures `npm audit`, 18 tests).
- AUD02-002 : politique de publication PUB-1, qui remplace l'heuristique de guillemets. Champs publics explicites, décisions texte par texte (`data/publication/text-decisions.json`), contrôle global, contrôle du site construit (`npm run publication:check`, porte, CI, Pages). ADR-0011 amendée.

### Modifié
- Corpus publié `0.3.0+0c9ebc16ce31` : 5 courts passages et 1 note d'accès supplémentaires retirés.

## [Non publié] — REMEDIATION-01 (branche `remediation-01`, tag `remediation-01-rc2`)

### Corrigé (AUDIT-01)
- AUD-001, 006, 011 : domaines numériques (symétrie toSI/fromSI, finitude des conversions, moyenne robuste, quantiles triés).
- AUD-002, 003, 004 : simulateur (annulations atomiques, fin effective, horizon, activité et inactivité) ; AUD-005 contesté, chemin critique formalisé ; ordre de la file (ADR-0010).
- AUD-007, 008 : complétude des référentiels segmentés, journal intégré sur l'intervalle absolu.
- AUD-009 : calculs en graphe acyclique. AUD-010 : `same-protocol` exige une preuve citée ; 3 groupes reclassés `same-source`.
- AUD-012, 017 : vue publique sans extrait tiers non autorisé (ADR-0011), registre des extraits.
- AUD-013 : latence SSD dérivée par Little retirée (hypothèses non démontrées).
- AUD-014 : porte de vulnérabilités, exceptions datées, `SECURITY.md`, SBOM. AUD-015 : aller-retour de l'URL. AUD-016 : CSV avec `schemaVersion`, `commit`, `excerptStatus`. AUD-018 : artefact unique testé puis déployé.

## [Non publié] — 0.1.0 (develop)

### Ajouté
- M00 : audit de l'environnement, du nom, des sources (59 sources, 39 exclusions), décision GM00.
- V0 :
  - JSON Schema 2020-12 et invariants (unités, références, provenance, protocoles, quantiles, calculs) ;
  - paquets `metrology`, `observers` (N = f·Δt, ∫f dt, observateur de référence, propagation, transfert) et `ontology` ;
  - pipeline raw → verdicts → curation → corpus qualifié (129 valeurs) ;
  - oracles CS-03 et propriétés CS-07.
- V1 : application Svelte/Vite/D3, avec chronologie logarithmique, fiches à trois niveaux de lecture, convertisseur, FR/EN, filtres, alternative tabulaire, export JSON/CSV et lien de partage. Les espaces non réalisés sont signalés.
- V3 (préparation) : moteur à événements discrets en femtosecondes BigInt, testé, non exposé.
- CI GitHub Actions (`ci.yml`) et workflow Pages (`pages.yml`). Image Playwright épinglée par digest, actions épinglées par SHA.
- Gouvernance : licences Apache-2.0 / CC BY 4.0 / CC0 1.0, NOTICE, CITATION.cff, CONTRIBUTING, CODE_OF_CONDUCT, ADR-0001 à ADR-0005.

### Ajouté (V2)
- Espaces Architecture, Comparaison et Observateurs. Groupes curés et observateurs dérivés du corpus, invariants de compatibilité (ADR-0006). Revue contradictoire G2 intégrée.

### Ajouté (V3–V5)
- V3 : espace Simulation, 5 scénarios dont toutes les durées viennent du corpus, chemin critique, ressources, journal d'événements, export (ADR-0007).
- V4 : Immersion, journal à la première personne dérivé des événements simulés (ADR-0008).
- V5 : Laboratoire (registre des sources, valeurs écartées et motifs, mesure navigateur avec statistiques documentées), `npm run contribute:check`, modèle d'issue (ADR-0008).
- Revues contradictoires G3 et G4/G5 intégrées ; correctifs responsive mobile.

### Ajouté (lot 2 du corpus, M01)
- 112 nouvelles valeurs extraites et vérifiées indépendamment ; corpus publié de 129 à **239** valeurs qualifiées, 15 domaines sur 15 (logique et émergent inclus).
- Grandeur `compute_rate` (flop/s) : TOP500 de 1993 à 2026 ; 7 nouveaux groupes de comparaison ; observateur « cycle de correction d'erreurs quantique ».
- Définitions des types de provenance (ADR-0005) ; test de précédence de curation.

### Corrigé (mineurs de la revue du lot 2)
- Audit des bornes sur tout le corpus (11 encodées), alerte de curation et test associé ; fiche affichant ≥/≤ ; conversions décimales exactes ; oracle des calculs à 1e-12 ; notes de groupes et observateur précisés ; ères et affirmations non sourcées retirées.

### Ajouté (incertitude structurée)
- Champ `uncertainty` des mesures (ADR-0009) : écart-type, erreur-type, « ± » non précisé, intervalle de confiance ; formulation de la source, n, normalisation SI, invariants, affichage dans la fiche et le tableau, export CSV. Trois dispersions publiées renseignées ; statistiques publiées (n inconnu déclaré) pour 12 valeurs : CUDA, MLPerf, Azure. Revue du modèle intégrée (« ± » toujours typé, protocole exigé, règles conditionnelles, garde sur les données). Affichage « µs » corrigé.

### Documentation (AUDIT-01, 2026-11-27)
- Ouverture de l'audit indépendant AUDIT-01 : tag `audit-01-baseline` (`491c989`), dossier probatoire `docs/audits/AUDIT-01/evidence/`, rapport de transmission. Aucun changement de code, de données ni du site.

### Corrigé (revue finale du 2026-11-27)
- Fiche : protocole, citation et localisateurs balisés `lang="en"` et signalés en FR ; extrait de source distingué du texte de curation ; étiquettes de percentiles exactes aux extrêmes.
- Invariant « la formulation contient la valeur » par jeton numérique (et les deux bornes d'un intervalle) ; formulation du clignement réduite au fragment littéral.
- CSV : un seul codage du n inconnu (cellule vide), colonnes `statisticsNNote`, `statisticsMethod`, `uncertaintyStatement`.
- Documentation : règle sur n et la méthode alignée sur ADR-0009 (CONTRIBUTING, matrice V03) ; comptes périmés de PROJECT_STATUS et NEXT_ACTIONS corrigés.

### Modifié
- Remplacement du squelette Jekyll du VPS par la chaîne Node/Vite (ADR-0001).

### Corrigé (revue contradictoire du 2026-11-26)
- Suppression de la synthèse automatique de protocoles et d'entrées de calcul dans la curation.
- Légende de l'axe logarithmique, champ fréquence, permissions du workflow Pages, arrondis et étiquettes d'affichage, injection CSV, valeurs calculées stockées en pleine précision.
