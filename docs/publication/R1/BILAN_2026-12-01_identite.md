# Bilan : identité visuelle publiée (2026-12-01)

- **Publié** par l'utilisateur : `main` = `b7cb5e8b74116532fc5fc97080c85df5f6a66d97`.
  - Exécutions : CI 46656569813 sur `main` (46655451757 sur la branche), Pages 46656569955, en succès.
  - Ce lot comprend aussi le bilan des lots 2 et 3, resté jusqu'ici sur la branche.
- **Décision** : ADR-0013. L'utilisateur a retenu les trois directions proposées (Signal d'horloge par défaut, Ruban spectral, Strates géologiques), avec un sélecteur.

## Vérifications après déploiement

| Contrôle | Résultat |
|---|---|
| `version.json` | `b7cb5e8…` |
| Fichiers servis comparés à une reconstruction de `b7cb5e8` | Identiques. SHA-256 : JS `6da53875fecd…`, CSS `2525210a2dff…`, HTML `82260ef715b0…`, version `f4360136064a…` |
| Polices auto-hébergées | Servies depuis le site (HTTP 200 sur les fichiers `.woff2`) ; aucune requête vers une autre origine |
| `publication:check` (PUB-1) sur les fichiers servis | OK : 0 suite de 6 mots provenant de 528 textes tiers retenus |
| Navigateur, production | **Signal** : fond `#0F1C2B`, polices Barlow, Barlow Condensed et IBM Plex Mono chargées, 8 repères. **Ruban** : le curseur à 10⁻⁹ s lit « 1 ns », « 4 secondes à 4 GHz », et la valeur voisine. **Strates** : 13 couches ; un clic sur « Secondes » zoome la chronologie (`z=0_2`). Les familles de police se chargent à la demande. 353 valeurs, 0 erreur de console. |
| Porte locale complète | PASS : 342 tests unitaires, 124 e2e (dont axe sur les 3 styles et sur mobile), `audit:gate` et `publication:check` OK |

Pendant la vérification, le navigateur partagé a d'abord affiché l'ancienne version depuis son cache : changer seulement l'ancre de l'URL ne recharge pas la page. Le rechargement forcé a chargé le nouveau script (`index-YRbzRBik.js`). Ce n'est pas un défaut du site.

## Défauts trouvés en cours de travail, tous corrigés avant publication

- Libellés de l'oscilloscope qui se chevauchaient : noms courts répartis sur trois rangées.
- Liens SVG imbriqués dans un élément déclaré comme image ; noms accessibles différents du texte visible.
- Contraste AA insuffisant sur les couches médianes des strates et sur leurs effectifs.
- Débordement horizontal sur mobile, dû aux libellés de valeur.
- Performance : environ 13 000 éléments de grille, remplacés par un arrière-plan CSS. Le test d'accessibilité est passé d'un dépassement de délai à environ 20 s.

## Suites

- **À partir du 2026-12-07** : typescript-eslint 8.74.0 ou plus, puis retrait de l'exception GHSA-g3hv-75wg-m249.
- **Après le 2026-12-12** : revoir l'override `cross-spawn`.
- **Facultatif** : redessiner les autres espaces (convertisseur, simulation…) dans l'esprit de chaque style ; aujourd'hui, ils n'en héritent que les jetons.
