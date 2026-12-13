# Le Studio Viral — Refonte front-end, première livraison

> **Rapport historique — première passe.** Voir désormais [`refonte-lot2.md`](refonte-lot2.md), [`refonte-maquettes.md`](refonte-maquettes.md) et [`reprise-vscode.md`](reprise-vscode.md) pour l’état actuel, les écrans supplémentaires et la récupération Git.

**Date : 13 décembre 2026**
**Dépôt source :** https://github.com/fbici/lestudioviral
**État :** code modifié localement, build réussi, aperçu de production disponible dans l’espace de travail. Aucun push, aucune publication Cloudflare, aucune migration de base et aucun changement d’authentification.

> Cette livraison est une première passe substantielle, pas une certification de conformité pixel par pixel des 20 maquettes. Les compositions principales sont retravaillées ; les écarts fonctionnels et visuels restants sont détaillés plus bas.

## 1. Architecture examinée

- Application React 19 avec routes App Router, exécutée par **Vinext / Vite**, et non par le serveur Next.js classique.
- Cible d’exécution : Cloudflare Workers. Assets statiques, stockage R2, bindings Images et limiteurs de débit définis dans `web/cloudflare.config.ts`.
- Données publiques : requêtes REST Supabase encapsulées dans `features/catalog`, `features/content`, `features/offers` et `features/creative`.
- Contact : composant client existant, validation API, protection Turnstile. Conservés.
- Back-office : layout protégé côté serveur, cookie de session, vérification du profil administrateur, API privées. Conservés.
- Site public : header et footer rendus depuis `app/layout.tsx` via `components/site-shell.tsx`.
- Styles hérités : tokens, styles globaux, design system, styles de production, overrides et CSS Modules. Plusieurs règles se chevauchaient.

L’inventaire des fichiers applicatifs, de leurs empreintes et des modules de pages est dans `refonte-inventory.json`. Les fichiers binaires existants de marque n’ont pas été remplacés.

## 2. Principaux problèmes identifiés et traités

### Mécanisme

L’ancien override masquait le SVG à l’accueil et appliquait une animation d’agrandissement à une image de fond. Ce zoom et les anciens dessins d’engrenages ont été retirés du composant actif.

`components/visuals/clockwork-lens.tsx` utilise désormais **l’image originale `public/images/hero-clockwork.png`** :

- boîtier et fond fixes ;
- dix zones circulaires du même visuel superposées et animées autour de leur propre centre ;
- sens de rotation alternés et vitesses linéaires distinctes ;
- identifiants de découpe uniques par instance ;
- arrêt de toutes les animations avec `prefers-reduced-motion`.

**Limite graphique explicite :** il s’agit de découpes raster animées. Ce n’est pas une reconstruction 3D, une simulation d’engrènement physiquement exacte ou une séparation complète des dents et ombres. Un rendu mécanique physiquement cohérent nécessitera un SVG ou un fichier source avec calques, ou une reconstruction dédiée.

Tous les appels restants au composant partagent ce mécanisme, notamment accueil, studio, accueil anglais et fond de connexion. La page 404 utilise l’illustration cassée déjà présente dans le projet ; elle reste statique.

### Navigation et identité

- Même structure de header sur toutes les pages publiques françaises, accueil compris.
- Liens : accueil, expertises, projets, à propos, studio, boutique, journal, contact et bascule de langue.
- État actif, header sticky, menu mobile avec état ouvert/fermé, fermeture après navigation et touche Échap.
- Logo d’origine `public/brand/lsv-crest.jpg`, sans filtre de niveaux de gris.
- Footer public partagé également sur l’accueil ; suppression du footer propre à l’ancienne page d’accueil.
- Polices Inter et Cormorant Garamond auto-hébergées par les packages Fontsource, sans requête vers Google Fonts.

### Cascade CSS

- Ancien override premium remplacé par une couche de refonte identifiée : `app/refonte.css`.
- Suppression de 37 règles de `production.css` ciblant des sous-chaînes de classes, du type `[class*="card"]` sous `[class*="page"]`. Elles agrandissaient notamment des libellés, des liens et le logo de connexion comme s’il s’agissait de grandes cartes.
- Les CSS Modules métier restent en place. Une migration complète du design system historique, devenu volumineux, reste souhaitable ; elle n’a pas été présentée comme accomplie.

## 3. Écrans modifiés

| Ensemble | Travail réalisé | Écarts / limites restants |
|---|---|---|
| Accueil | Composition deux colonnes, mécanisme, compétences, introduction, sélection dynamique et appel à contact | Pas de statistiques inventées. Les trois principes remplacent les chiffres non vérifiés des maquettes. Les projets réels nécessitent le CMS. |
| Expertises | Catalogue à cartes, icônes, filtres interactifs par domaine | Catalogue vide affiché honnêtement sans Supabase ; classement par mots-clés en attendant une taxonomie exposée par l’API. |
| À propos | Hero photographique, mission, aspiration, valeurs et sections CMS conservées | Pas de dates d’histoire inventées. La chronologie de la maquette n’est pas encore alimentée. |
| Contact | Composition image/formulaire, champs, consentement, canal WhatsApp existant | Champs et protections existants conservés ; formulaire plus complet que la maquette. Envoi indisponible sans Turnstile. |
| Boutique | Deux cartes des maisons existantes, sélection et destinations Chariow préservées | Même asset existant sur les deux cartes. Deux visuels spécialisés pourront remplacer ce visuel partagé. |
| Légal / confidentialité | Sommaire ancré, colonne de lecture, titres et séparateurs dorés | Mentions légales réelles et durées de conservation à compléter par l’éditeur. |
| 404 FR/EN | Composition centrée, illustration existante, retour à l’accueil | Illustration statique, pas de zoom. |
| Connexion | Logo existant, carte vitrée, formulaire et mécanisme partagé | Pas de réinitialisation de mot de passe ajoutée : ce parcours n’existait pas. |
| Shell admin | Barre latérale, navigation active, topbar, couleurs et adaptation mobile | Les protections de session sont inchangées. |
| Dashboard | Cartes de compteurs, répartition réelle des contenus et anneau de publication | Pas de faux revenus, visiteurs ou historique. Ce sont des métriques de contenu, pas d’analytics commerciaux. |
| Utilisateurs | Tableau sémantique, recherche, pagination, édition | L’API actuelle n’expose ni e-mail ni rôle : colonnes non inventées. Création de compte toujours dans Supabase Auth. |
| Témoignages | Grille de citations, attribution, état de publication et formulaire d’édition | Pas de note en étoiles ni de commutateur « homepage » : champs non exposés par l’API actuelle. |
| Catégories | Arborescence lue depuis `parent_id`, sélection et édition en deux panneaux | Ni drag-and-drop ni modification du parent ajoutés sans endpoint adapté. Sélecteur d’icônes illustré encore à réaliser. |
| Journal admin | Tableau, recherche, filtre de statut, pagination, accès à l’édition et aperçu des articles publiés | Ni catégorie ni auteur disponibles dans cette réponse API ; pas de faux boutons de suppression. |
| Édition d’article | Formulaire de modification restructuré avec panneau publication et SEO ; style partagé pour la création | Contenu en texte simple, comme dans le stockage et le rendu existants. Un véritable éditeur riche, médias inline et planification demandent une intégration dédiée. |
| Messagerie | Liste/détail, recherche, notes internes, statut, réponse via `mailto:` et retours de sauvegarde | Aucun e-mail n’est envoyé automatiquement par cette interface. |
| Médiathèque | Grille/détail, recherche, import repliable, sélection | Alt text en lecture seule ; suppression et édition non simulées. |
| Paramètres / CMS / audit | Styles communs, création repliable, paramètres éditables, panneau du logo existant | L’éditeur d’identité complet de la maquette n’est pas encore implémenté. Les paramètres JSON ne sont pas présentés comme tous reliés au rendu public. |
| Autres listes et détails publics | Header/footer, tokens, typographie partagés ; routes conservées | Pas de reprise individuelle complète des fiches dynamiques faute de contenus accessibles localement. |

Le nouvel asset `public/images/studio-interior.jpg` est une **illustration photographique générée par IA**, pas une photographie revendiquée des locaux du studio. Le logo et les autres assets existants sont conservés.

## 4. Validation exécutée

### TypeScript et build

- Types Worker générés avec `cf workers types`.
- `tsc --noEmit` : réussi.
- Build Vite / Vinext / Cloudflare : réussi.
- `git diff --check` : réussi avant constitution des livrables.

Le build mentionne la limite de classification statique des routes de Vinext. Ce message n’est pas un échec de compilation.

### Site public réel, sans services externes configurés

Tests Playwright sur **14 routes × 2 largeurs : 1 376 px et 390 px**, soit **28 rendus** :

- `/`, `/contact`, `/boutique`, `/a-propos`, `/expertises`, `/mentions-legales`, `/confidentialite` ;
- `/projets`, `/produits`, `/studio`, `/blog`, `/en`, `/en/projects`, `/en/blog`.

Résultat : HTTP 200 pour ces routes, aucune erreur JavaScript non interceptée et aucun débordement horizontal de page détecté.

Vérifications supplémentaires réussies :

- identité des liens du header sur toutes les routes publiques FR testées ;
- présence du logo original ;
- dix pièces animées et matrice de rotation réellement changeante ;
- arrêt des animations avec préférence de mouvement réduit ;
- menu mobile, navigation et fermeture après navigation ;
- route inexistante : HTTP 404 ;
- cinq endpoints admin sans session : HTTP 401 ;
- page protégée : redirection vers la connexion, sans header public.

Résultats structurés dans `validation/public-check.json`.

### Composants admin : tests isolés, avec fixtures

Sans identifiants de production, les mêmes composants clients sont montés dans un **harness de test distinct**, jamais dans une route admin rendue publique et sans désactiver l’authentification serveur.

**11 vues × 2 largeurs = 22 rendus** : dashboard, utilisateurs, redirections, témoignages, catégories, paramètres, articles, messages, médias, création d’article, catalogue.

Aucune erreur JavaScript non interceptée ni débordement horizontal détecté. Contrôles supplémentaires réussis : recherche, pagination utilisateurs, payload PATCH utilisateur, filtres HTTP des redirections, payload POST redirection, recherche messages, payload PATCH de note interne, recherche média et sélection de catégorie.

**Important :** les réponses API du harness sont fictives et signalées comme telles. Ces tests ne valident pas l’écriture réelle dans Supabase ou R2. Résultats dans `validation/admin-check.json`.

### Non couverts

- Connexion réelle et opérations de production avec compte administrateur.
- Upload R2 et envoi Turnstile réels.
- Rendus de fiches dynamiques avec des contenus éditoriaux longs et médias réels.
- Safari, Firefox, lecteur d’écran, audit complet WCAG et performances mobiles.
- Validation visuelle exhaustive aux autres breakpoints, notamment 320, 768 et 1 024 px.
- Conformité pixel par pixel des 20 références.

## 5. Points existants à traiter avant recette finale

1. **Configuration externe manquante localement** : URL et clé publique Supabase, clé de service côté serveur, clés Turnstile et ressources Cloudflare selon `external-setup.md`. Ne pas transmettre de secrets dans le chat.
2. **Écart de nommage dans le GET workspace existant** : le chemin est construit directement avec `resource`. Pour `users`, `settings` et `audit`, la documentation et les autres endpoints utilisent respectivement `admin_users`, `site_settings` et `audit_logs`. Ce point est signalé à la lecture du code ; il n’a pas été modifié dans cette refonte front-only et doit être vérifié/corrigé côté API avant recette sur données réelles.
3. **Contrats de données incomplets par rapport aux maquettes** : e-mails/rôles, notes des témoignages, mise en avant sur accueil, catégories d’articles, éditeur riche, médias éditables et identité de marque complète.
4. **Base CSS historique importante** : la couche active est clarifiée et les règles dangereuses ont été retirées, mais une consolidation complète par composants reste à faire.
5. **Dépendances** : `npm` signale 10 vulnérabilités dans l’arbre installé, dont 5 élevées et 5 modérées. Pas d’`audit fix --force` appliqué pendant une refonte visuelle ; un traitement séparé avec tests de compatibilité est nécessaire.

## 6. Relancer le projet et les vérifications

Prérequis du dépôt conservé : **Node ≥ 22.23.0**.

```bash
cd web
npm ci
npm run typecheck
npm run build
npm run start -- --host 0.0.0.0 --port 5173
```

Sans secrets locaux, les pages publiques restent consultables avec leurs états vides explicites ; l’administration ne devient pas accessible pour autant.

Vérifications navigateur publiques, dans un autre terminal :

```bash
npx playwright install chromium
npm run test:visual:public
```

Tests isolés des composants privés, sans services réels :

```bash
npm run test:visual:serve
# autre terminal, depuis web/
SCREENSHOTS=0 npm run test:visual:admin
```

Le harness écoute sur 5174 et annonce explicitement des données de test. Arrêter ce serveur après validation. Il ne fait pas partie des routes de production de Vinext.

Dans l’environnement Arena utilisé pour cette livraison, `XDG_CONFIG_HOME=/home/user/.arena/cloudflare-config` a été défini pour éviter un conflit avec le fichier `.config` réservé de l’environnement. Ce réglage n’est pas nécessaire sur une machine disposant d’un répertoire de configuration normal.

## 7. Livraison

- Sources modifiées dans `web/`.
- Inventaire : `docs/refonte-inventory.json`.
- Bilan et réserves : ce document.
- Rapports structurés et captures publiques : `docs/validation/`.
- Archive de sources et patch fournis dans l’espace de travail.
- Aucun secret, aucun `node_modules`, aucun `.git`, aucun build généré dans l’archive de sources.

La prochaine recette doit porter sur des données de préproduction représentatives, puis sur les écarts listés dans le tableau des écrans. L’existence de 50 rendus de test ne remplace pas cette recette fonctionnelle ni la comparaison détaillée aux 20 maquettes.
