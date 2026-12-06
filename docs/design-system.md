# Le Studio Viral — Direction artistique et système de design

**Statut :** spécification et fondations implémentées au Sprint 2; revue visuelle multi-tailles encore à effectuer.

## Principe visuel

Un studio numérique sombre et immersif où les contenus visuels sont les vedettes. Noir dominant, grands espaces, compositions éditoriales asymétriques et accents lumineux localisés. Éviter le tableau de bord générique, les halos partout, les dégradés en plein écran et les cartes répétées sans rythme.

## Tokens de couleur

| Token | Valeur | Usage |
|---|---|---|
| `color.bg` | `#08080D` | Fond principal |
| `color.bg.subtle` | `#101019` | Sections secondaires |
| `color.surface` | `#171722` | Cartes et panneaux |
| `color.surface.raised` | `#1E1B2B` | Menu, panneau en avant |
| `color.violet` | `#7C3AED` | Accent principal, action |
| `color.violet.bright` | `#9B5CFF` | Focus et accent de détail |
| `color.magenta` | `#FF3D81` | Accent ponctuel |
| `color.text` | `#FFFFFF` | Texte principal |
| `color.text.muted` | `#A1A1B5` | Texte secondaire |
| `color.border` | `#292938` | Traits et séparateurs |
| `color.success` | `#22C55E` | Réussite |
| `color.warning` | `#F59E0B` | Avertissement |
| `color.error` | `#EF4444` | Erreur |

Les états ne reposent jamais sur la couleur seule. Contraste vérifié pour chaque paire de texte et fond avant livraison.

## Typographie

- Titres : **Space Grotesk**, variables si licence et chargement validés; fallback sans-serif.
- Interface et corps : **Inter**, fallback sans-serif.
- Titres d'affiche fluides, interlignage resserré; texte courant limité à une mesure de lecture confortable.
- Échelle de départ : 12/16/20/24/32/48/64/72 px, ajustée par composition et viewport, sans saut de hiérarchie.

Les polices seront auto-hébergées via les outils Next lorsque possible pour réduire les connexions externes et stabiliser le rendu.

## Grille, espace et forme

- Grille desktop 12 colonnes avec largeur de lecture centrée; marges fluides.
- Pas d'espace de base 4 px; échelle fréquente 8, 12, 16, 24, 32, 48, 64, 96 px.
- Rayon petit 8 px, standard 14 px, grand 24 px; pilules réservées aux filtres et petits labels.
- Bordures fines et discrètes; ombre réservée à l'élévation réelle.
- Cartes catalogue guidées par l'image, titres alignés, métadonnées sobres; ratio média choisi par contenu.

## Comportement et mouvement

- Transitions de couleur et déplacement léger, 140–240 ms; entrées de page sobres et non bloquantes.
- Un hero animé doit rester lisible si son mouvement ne s'exécute pas; images fixes de repli.
- `prefers-reduced-motion` supprime ou réduit les translations, parallaxe et lecture automatique.
- Pas de son automatique; vidéos avec contrôles natifs ou accessibles.
- Focus clavier clairement visible; hover jamais seule indication d'interaction.

## Composants prioritaires

| Composant | États à concevoir |
|---|---|
| Bouton primaire/secondaire/texte | repos, hover, focus, actif, désactivé, chargement |
| Lien de navigation et menu mobile | actif, focus, ouvert/fermé |
| Carte catalogue | repos, hover, focus, média manquant |
| Champ, select, textarea | repos, focus, erreur, désactivé, succès si utile |
| Filtre/recherche/pagination | sélection, chargement, vide, erreur |
| Notification et confirmation | succès, information, avertissement, erreur |
| Tableau admin et liste média | sélection, vide, chargement, erreur, pagination |
| Dialog/panneau | ouvert, fermeture, focus piégé, confirmation destructive |

## Responsive et critères de revue

Points de revue obligatoires : 1440, 1024, 768, 390 et 360 px. Le bureau utilise la composition éditoriale complète; tablette réorganise la grille et rapproche les contrôles; mobile passe en une colonne avec filtres repliables, navigation adaptée au pouce et titres composés. Vérifier aussi clavier, zoom, mouvement réduit, images lentes et traductions longues.

Ce document fixe la direction; il ne remplace pas une inspection réelle des écrans aux tailles requises. Aucun écran ne sera déclaré visuellement terminé avant cette revue.

## Implémentation Sprint 2

Les variables sont centralisées dans `web/app/tokens.css` et importées par les styles globaux. Les polices Inter Variable et Space Grotesk Variable sont embarquées localement via Fontsource, avec des fallbacks système. Les composants sans dépendance tierce se trouvent dans `web/components/ui/` :

- `Button` : variantes primaire, secondaire, discrète et danger; tailles petite, standard et grande; désactivé, chargement, hover, focus visible et actif.
- `TextField` et `TextAreaField` : label explicite, description et erreur liées avec `aria-describedby`; erreur exposée via `aria-invalid`; hover, focus et désactivé.
- `StatusBadge` : tons neutre, accent, succès, avertissement et erreur, toujours accompagnés d'un libellé.
- `ComponentPreview` : aperçu interactif en page d'accueil provisoire; actions de démonstration annoncent un état local sans simuler une sauvegarde.

Le thème respecte `prefers-reduced-motion`; les composants utilisent les mêmes couleurs, rayons, espaces et durées que les tokens. Le navigateur n'a pas pu être lancé dans cet environnement, donc le rendu aux largeurs listées dans la section précédente reste à valider.

