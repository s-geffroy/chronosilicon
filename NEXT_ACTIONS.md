# NEXT_ACTIONS — CHRONOSILICON

Backlog court, classé par valeur pédagogique (directive R1 v2.0 §6, v2.1). Mis à jour le 2026-11-27. L'ancienne liste est archivée dans `docs/archives/NEXT_ACTIONS_2026-11-27_avant-R1.md`.

## Publication

1. PUBLICATION-01 et R1 v2.1 sont publiées (`e48db4e`, 2026-11-27). La session de l'agent n'a pas la permission de pousser sur `main` : les publications suivantes passent par une commande de l'utilisateur ou par une permission accordée.

## Contenu

2. Enrichir les univers peu remplis, par lots équilibrés et sourcés :
   - priorité 1 : vie quotidienne (gestes, repas, sommeil), physiologie, biologie ;
   - priorité 2 : cognition, nature (météo, saisons, croissance), chimie (réactions, diffusion), physique (attoseconde, femtoseconde) ;
   - priorité 3 : transports (trajets, aviation), industrie, histoire et géologie (civilisations, ères, tectonique).
3. ~~Saccade, TGV~~ (lot 2). Restent sans source ouvrable : la traversée d'un porte-conteneurs Asie–Europe (CMA CGM, Hapag-Lloyd, Maersk en 403, UNCTAD non essayé) et un vol régulier Paris–New York. Également à vérifier : l'échange des liaisons hydrogène de l'eau (Chem Rev, bloqué). Décennies encore vides : 10⁻¹⁸, 10⁻¹⁴, 10¹³, 10¹⁴, 10¹⁶.
4. Ajouter des comparaisons entre univers à mesure que le corpus s'étoffe, par exemple un trajet et un paquet réseau, ou une saison et l'entraînement d'un modèle d'IA.

## Données que l'utilisateur peut fournir (sources bloquées pour l'agent)

- **BLS ATUS 2025, tableau 1** (https://www.bls.gov/news.release/atus.t01.htm, accès refusé à l'agent) : sommeil, repas, télévision, et heures travaillées (tableau du communiqué). Une copie (PDF ou capture) suffit à vérifier les 4 valeurs en attente.
- **Porte-conteneurs Asie–Europe du Nord** : un horaire publié par un armateur, ou le Review of Maritime Transport (CNUCED).
- **Vol régulier Paris–New York** : un horaire de compagnie.
- **Chem Rev 2026** (doi:10.1021/acs.chemrev.6c00516), si vous y avez accès : la phrase « ∼2.5 ps ».

## Interface

5. Sur mobile, les libellés de bandes se tronquent : envisager une bande active développée.
6. Mettre en avant l'entrée « 4 GHz = 1 cycle par seconde subjective » par un exemple guidé sur la page d'accueil.
7. Permettre de choisir les comparaisons dans l'espace Comparaison.

## Maintenance

8. **À partir du 2026-12-07** (et avant le 2027-01-31) : passer typescript-eslint à la version 8.74.0 ou plus, puis retirer l'exception GHSA-g3hv-75wg-m249. ESLint 10.15.0 est déjà appliqué depuis le 2026-11-27.
8b. **Après le 2026-12-12** : revoir l'override `cross-spawn` 7.1.2 (exception à la règle des deux semaines du 2026-12-01, voir `SECURITY.md`) et le retirer quand ESLint tirera une version corrigée.
9. Vérifier le premier run de `pages.yml` à la prochaine publication (artefact unique, `publication:check`).
10. **Droits (questions ouvertes, décision de l'utilisateur)** : une revue humaine de PUB-1, et le sort des extraits historiques du dépôt (`docs/audits/AUDIT-02/remediation/PUBLIC-CONTENT-OPTIONS.md`).
