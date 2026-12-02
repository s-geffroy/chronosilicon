# Politique de sécurité — CHRONOSILICON

Le site est **statique** (GitHub Pages) : il n'a ni backend, ni compte, ni cookie, ni stockage local, ni analytics, et n'envoie aucune requête vers une autre origine (test e2e). La surface d'attaque se réduit donc à deux éléments :
- le code JavaScript livré au navigateur ;
- la chaîne de construction : dépendances npm, image de conteneur, actions GitHub.

## Signaler une vulnérabilité

Ouvrir une *issue* GitHub sans détail exploitable et demander un canal privé, ou utiliser le signalement privé de vulnérabilités de GitHub s'il est activé sur le dépôt. Ne jamais publier de secret : le dépôt n'en contient aucun.

## Contrôle des dépendances (AUD-014, REMEDIATION-01)

- **Porte bloquante** : `npm run audit:gate` (`scripts/audit-gate.ts`), exécutée en CI (`ci.yml`), avant chaque déploiement (`pages.yml`) et dans `scripts/run-gate.sh`. Ses règles :
  - **dépendances de production** (code livré : `svelte`, `d3-scale`, `d3-array`) : toute vulnérabilité, quelle que soit sa gravité, fait échouer ;
  - **dépendances de développement** : la gravité *high* ou *critical* fait toujours échouer. La gravité *moderate* ou *low* fait échouer, sauf exception datée et motivée ;
  - une exception expirée fait échouer.
- **Exceptions** : `security/audit-exceptions.json`, schéma 2 (REMEDIATION-02, AUD02-001). Une exception couvre **un seul avis sur un seul paquet** : même identifiant GHSA, même paquet vulnérable, même gravité, même plage affectée, portée développement, avant sa date d'expiration. Elle indique aussi la raison pour laquelle l'avis ne s'applique pas au site publié, la date de décision et l'expiration (92 jours au plus), ainsi que `paths`, les paquets qu'npm signale comme atteints par cet avis. La porte échoue :
  - sur tout autre avis, même pour un paquet déjà couvert, ou si la gravité ou la plage changent ;
  - sur tout paquet atteint par un chemin transitif absent de `paths` ;
  - sur un rapport `npm audit` au format inattendu, une référence `via` sans cible, ou une exception mal formée.

  Une exception qui ne correspond plus à rien est signalée (avertissement), pour être retirée. **Aucun renouvellement automatique.** Exceptions en vigueur : GHSA-g3hv-75wg-m249 et GHSA-c859-jr93-m5j4 (minimatch, via typescript-eslint), jusqu'au **2027-01-31**. À cette date, il faut mettre à jour les dépendances ou décider d'une nouvelle exception motivée.
- **Rejeu hors ligne** : `npm run audit:gate -- --all A.json --prod P.json [--today AAAA-MM-JJ]` applique la porte à des rapports enregistrés (tests `tests/audit-gate.test.ts`, fixtures `tests/fixtures/npm-audit/`).
- **SBOM** : `npm run sbom` produit un inventaire CycloneDX 1.5 des dépendances. La CI l'écrit et en affiche le nombre de composants. Une copie datée accompagne chaque dossier de remédiation.
- **Épinglage** : versions exactes dans `package.json` et `package-lock.json` (intégrité SHA-512), image Playwright épinglée par digest, actions GitHub épinglées par SHA de commit.
- **Mises à jour** : uniquement des versions publiées depuis au moins deux semaines, chacune dans un commit dédié qui rejoue la porte complète.
  - **Exception du 2026-12-01, décidée par l'utilisateur** : `cross-spawn` est forcé en **7.1.2** (`overrides` de `package.json`), publié le 2026-11-29, donc à moins de deux semaines.
    - Motif : l'avis critique GHSA-ghv9-86vm-4v8m, une injection de commande sous Windows au lancement de fichiers batch, touche 7.0.0 à 7.0.6. Cette version, tirée par ESLint, n'est utilisée qu'en développement.
    - Risque accepté : une version très récente (chaîne d'approvisionnement), contre un avis critique bloquant.
    - À revoir après le 2026-12-12 : retirer l'override dès qu'ESLint dépend d'une version corrigée.

## Artefact publié (AUD-018)

Le site est construit **une seule fois**. L'artefact est empreinté (`npm run dist:manifest -- write`), puis testé tel quel par la suite e2e (`E2E_PREBUILT=1`, sans reconstruction). Ses empreintes sont revérifiées (`-- check`) avant le téléversement vers Pages. Les SHA-256 figurent dans le résumé du run GitHub Actions.

## Limites

Il n'y a ni test de pénétration, ni analyse statique de sécurité dédiée (SAST), ni Dependabot. `npm audit` dépend de la base d'avis du registre npm au moment de l'exécution.
