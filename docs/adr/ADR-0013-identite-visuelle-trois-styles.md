# ADR-0013 : Identité visuelle, trois styles au choix

- **Statut** : accepté (2026-12-01).
- **Décision de l'utilisateur** : identité et chronologie dans le périmètre ; trois directions proposées par le mainteneur, et retenues toutes les trois « avec un sélecteur » ; Signal d'horloge par défaut.

## Décision

- **Sélecteur « Style »** dans l'en-tête. L'état est partageable par l'URL (`st=signal|ribbon|strata`) et appliqué en `data-style` sur `<html>`. Les jetons sont définis dans `apps/web/src/styles.css`, les composants lisent les mêmes variables CSS.
- **Signal d'horloge** (par défaut), un instrument de mesure.
  - Couleurs : écran bleu nuit `#0F1C2B`, graticule ; deux voies d'oscilloscope, jaune `#F2C94C` pour l'horloge de référence et cyan `#56CCF2` pour les phénomènes.
  - Polices : Barlow et Barlow Condensed ; IBM Plex Mono pour les lectures d'instrument seulement.
  - Héros : un signal carré à la fréquence choisie, au-dessus d'une trace de 8 repères du corpus sur l'échelle de 10⁻¹⁸ à 10¹⁸ s.
- **Ruban spectral**, une fiche pédagogique.
  - Couleurs : papier millimétré clair `#EEF1F4`, encre marine.
  - Police : Atkinson Hyperlegible.
  - Héros : 36 décennies en spectre, avec un curseur qui lit la durée physique, la durée subjective et la valeur la plus proche.
- **Strates géologiques**, un carnet de terrain.
  - Couleurs : papier gris-vert `#E4E8E1`, encre basalte.
  - Police : Source Serif 4.
  - Héros : les 13 bandes empilées, des plus claires aux plus sombres, avec un exemple et un effectif par couche ; un clic zoome la chronologie.

## Contraintes respectées

- **Polices** auto-hébergées sous licence OFL-1.1, via les paquets `@fontsource` publiés depuis plus de deux semaines. Aucune requête vers une origine tierce (test e2e). Le navigateur ne télécharge que les familles du style actif.
- **Accessibilité** :
  - contraste AA vérifié pour chaque style et pour chaque couche des strates (test axe sur les trois styles) ;
  - mouvement réduit respecté : un seul balayage de la trace au chargement ;
  - sur mobile, les libellés du signal passent dans une liste lisible.
- **Couleur jamais seule** : univers et provenance restent écrits.
- **Performance** : la grille de la chronologie est dessinée en arrière-plan CSS, au lieu de 37 éléments par ligne (environ 13 000 éléments supprimés).

## Conséquences

- Les autres espaces héritent des jetons sans être redessinés.
- Ajouter un style revient à définir un bloc de jetons et une variante du héros.

## Amendement du 2026-12-01 : les autres espaces

Demande de l'utilisateur : redessiner les autres espaces dans l'esprit de chaque style. Les composants n'ont pas changé ; seule la **matière** des blocs partagés change selon le style (`styles.css`). Ces blocs sont les résultats, les tableaux, le chronogramme, le journal, les avis, les contrôles de formulaire et les boutons d'action.

| Bloc | Signal d'horloge | Ruban spectral | Strates géologiques |
|---|---|---|---|
| Signature sous le titre | Signal carré jaune | Bande spectrale | Trois couches |
| Résultats | Panneau d'affichage, valeur clé en chiffres d'instrument (cyan) | Fiche arrondie avec liseré spectral | Tableau de carnet : filets doubles, pointillés, petites capitales |
| Tableaux | Grille fine, en-têtes condensés, ligne survolée | Cadre arrondi, lignes alternées | Filets horizontaux, en-têtes en petites capitales |
| Chronogramme | Barres-traces cyan sur graticule, attente en tirets jaunes | Barres arrondies en dégradé spectral | Barres en couches ocre et brunes |
| Journal | Filet cyan, horodatage jaune | Filet en dégradé spectral | Double filet, horodatage en italique |

Les tests suivent ces changements :
- axe passe sur le convertisseur, la simulation, l'immersion et la comparaison, dans les trois styles (projets bureau) ;
- le test d'accessibilité des 9 vues attend désormais le titre et les polices, et non plus le silence réseau (`networkidle`), devenu instable sous Firefox avec les polices chargées à la demande. Ses attentes sont inchangées.
