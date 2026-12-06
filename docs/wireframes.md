# Le Studio Viral — Wireframes fonctionnels

**Statut :** cadrage textuel Sprint 0. Ces wireframes décrivent la hiérarchie et les interactions, pas les dimensions finales.

## Site public

### Accueil

```text
┌──────────────────────────────────────────────────────┐
│ LSV      Studio  Projets  Produits  Journal  Contact │
│                                      FR / EN   Menu   │
├──────────────────────────────────────────────────────┤
│ [label de marque]                                     │
│ Les idées prennent vie.                               │
│ Expériences numériques — proposition configurable    │
│ [Explorer les projets] [Parler de votre idée]         │
│                 visuel/animation de marque            │
├──────────────────────────────────────────────────────┤
│ Projets sélectionnés       [Voir le catalogue]        │
│ [carte] [carte] [carte]  ← contenu publié en base     │
├──────────────────────────────────────────────────────┤
│ Expertises (offres publiées) │ Bande manifeste        │
├──────────────────────────────────────────────────────┤
│ Produits / créations publiés                           │
├──────────────────────────────────────────────────────┤
│ Appel à collaboration                    [Contact]    │
├──────────────────────────────────────────────────────┤
│ pied de page, navigation, réseaux configurés          │
└──────────────────────────────────────────────────────┘
```

Le hero peut porter un visuel de marque, mais aucun chiffre, nom de client ou projet fictif. Si le catalogue est vide, afficher un état éditorial intentionnel et garder l'appel contact utilisable.

### Catalogue

```text
┌ En-tête / fil d'Ariane                                  ┐
│ Projets et créations                                    │
│ Introduction administrable                              │
│ [Rechercher…] [Type ▾] [Catégorie ▾] [Trier ▾]          │
│ [Tous] [Logiciels] [Plateformes] [Audiovisuel] …       │
│ ┌ carte visuelle ┐ ┌ carte visuelle ┐ ┌ carte visuelle ┐│
│ │ titre / type   │ │ titre / type   │ │ titre / type   ││
│ │ résumé / tags  │ │ résumé / tags  │ │ résumé / tags  ││
│ └────────────────┘ └────────────────┘ └────────────────┘│
│ pagination ou chargement progressif accessible         │
└────────────────────────────────────────────────────────┘
```

Filtres reflétés dans l'URL; état vide, erreur et chargement conçus; résultats issus du catalogue publié.

### Détail projet

```text
┌ Retour catalogue / catégorie                           ┐
│ Type · date éventuelle                                  │
│ Titre localisé             visuel principal             │
│ résumé court                                              │
├ Contexte → approche → réalisation (sections gérées)     │
│ galerie ordonnée avec textes alternatifs                │
│ détails, technologies, catégories, liens vérifiés       │
├ contenus liés publiés                                     │
└ contact / navigation suivante                             ┘
```

Les sections absentes sont masquées; les liens externes sont distingués et validés. Aucun bloc de résultats chiffrés sans source fournie.

### Produits

```text
Titre et introduction configurables
[type ▾] [catégorie ▾] [recherche]
Grille de produits numériques publiés
Carte: média / nom / résumé / type / prix seulement si renseigné
Détail: description / format / liens d'achat externes si configurés
```

La boutique au lancement est un catalogue éditorial; panier/paiement ne sont pas inclus sans validation de périmètre.

### Studio créatif

```text
Hero manifeste → filtres (vidéo, animation 3D, musique, édition)
Galerie éditoriale de médias publiés → détail/lecture accessible
Contrôles visibles, sous-titres/transcription si disponibles
```

Ne pas lancer automatiquement de son; mouvement réduit respecté.

### Contact

```text
Titre et coordonnées publiés/configurés
Formulaire: nom, email, sujet, message, consentement si requis
Validation en ligne + serveur → chargement → confirmation réelle
État d'erreur avec conservation du texte; anti-abus invisible si possible
```

### Détail adaptatif mobile

Navigation compacte avec menu accessible; hero en colonne; filtres dans panneau dédié; cartes en une colonne; médias responsives; commandes fixes limitées à l'essentiel. Le contenu conserve sa hiérarchie au format 360–390 px.

## Administration

### Connexion admin

```text
┌ LSV Admin                                  FR / EN ┐
│ Connexion sécurisée                                  │
│ Email                                               │
│ Mot de passe                                        │
│ [Se connecter]                                      │
│ erreur générique / état envoi / récupération         │
└─────────────────────────────────────────────────────┘
```

Pas d'inscription publique; erreurs de connexion non révélatrices de l'existence du compte.

### Dashboard

```text
┌ Barre latérale: Vue d'ensemble, Catalogue, Médias… ┐
│ En-tête: titre / locale / profil / quitter          │
│ Résumé éditorial: brouillons, publiés, messages     │
│ Raccourcis: nouveau projet / médias / messages      │
│ Activité récente issue du journal d'audit           │
│ Graphiques/statistiques seulement si données fiables│
└─────────────────────────────────────────────────────┘
```

Si aucun contenu n'existe, les compteurs valent zéro et les actions de démarrage sont proposées.

### Formulaire projet

```text
┌ retour / titre projet / statut brouillon             ┐
│ onglets: Contenu FR | Content EN | Médias | SEO      │
│ type, slug, titre, résumé, description, sections     │
│ catégories, tags, technologies, liens                 │
│ média principal, galerie avec ordre et alt localisé  │
│ erreurs proches des champs / sauvegarde / publier    │
└─────────────────────────────────────────────────────┘
```

Validation des traductions obligatoires, slugs uniques, liens et médias référencés; confirmation avant publication; sauvegarde avec résultat réel.

### Médiathèque

```text
┌ Médias / [Téléverser] / [Recherche] [Type]           ┐
│ grille responsive avec sélection et pagination       │
│ sélection → panneau: aperçu, nom, alt FR/EN, crédit  │
│ état vide / progression / erreur / succès            │
└─────────────────────────────────────────────────────┘
```

Afficher taille, dimensions et type; rejeter clairement les formats non admis; empêcher suppression d'un média utilisé sans remplacement explicite.

