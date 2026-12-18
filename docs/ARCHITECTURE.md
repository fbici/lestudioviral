# Architecture et règles maintenues

## Application

- `web/app/` : routes publiques françaises, routes anglaises sous `/en`, bureau privé et API.
- `web/components/` : composants publics et formulaires administratifs ; `features/` : modèles, schémas et dépôts métier ; `lib/` : intégrations partagées.
- `web/cloudflare.config.ts` : Worker `lestudioviral`, configuration Vinext, R2, images, limites et secrets déclarés.
- `web/supabase/migrations/` : historique SQL versionné, contraintes, politiques RLS et fonctions transactionnelles. Ne pas supprimer ni rejouer les migrations déjà appliquées.
- `web/public/` : ressources statiques publiques. Ne jamais y déposer de document confidentiel.
- `web/tests/` : tests de données, handlers, SQL et interfaces ; jeux de données isolés, pas des contenus réels publiés.

## Publications

Les lectures publiques respectent statut, visibilité et date de publication. Un brouillon, un contenu privé/archivé ou une publication future ne doit pas être exposé. Les relations médias et détails suivent ces règles. Le site privilégie les traductions EN publiées ; à défaut, le contenu FR publié est conservé avec la mention « Available in French ». Les catégories sont explicites, pas déduites de mots-clés.

- **Boutique** : deux enseignes ; produits et ebooks, jamais une section produits dans Studio. Le portail présente les enseignes, pas une liste d’ebooks.
- **Projets** : présentation dédiée, avancement et accès externe. La page d’attente/accès utilise le visuel plein écran sans en-tête ni pied de page. C’est une présentation, pas une garantie de confidentialité : garder les données sensibles privées/en brouillon.
- **Studio** : fiche dédiée, pas une fiche projet. Vidéo indépendante : titre, description, couverture et une ou deux URL HTTPS YouTube/TikTok/Facebook. Série : **une seule fiche**, affiche, nombre d’épisodes, un ou deux liens vers le même épisode 1 uniquement. Musique : titre, description, image et audio importé. Galerie et édition existantes conservées.
- **Médias** : import authentifié, type/signature/taille vérifiés, stockage R2 privé ; exposition via l’API et les relations publiées. Requêtes byte-range supportées pour l’audio, sans contourner les contrôles d’accès.

## Taxonomies et navigation mobile

`technologies` reste la source unique : CRUD administratif protégé, sélection de projets par ID, relations `catalog_item_technologies`. L’enveloppe `cms_save_catalog_technologies` (008, rôle serveur uniquement) valide les IDs avant toute écriture et remplace les associations dans la même transaction que la fiche. Les filtres publics catégorie/technologie utilisent des jointures `!inner` pour filtrer les parents et leurs totaux, pas seulement leurs relations imbriquées.

Les logos de technologies sont des ressources SVG Devicon v2.17.0 stockées localement dans `public/icons/technologies/`, avec licence MIT. `features/technologies/icons.ts` définit les 62 clés et alias exacts ; `technology-label.tsx` affiche le logo décoratif et le nom lisible (ou un pictogramme générique). La migration 010 ajoute `icon_key` facultatif et borné ; aucune URL ou markup administrateur n’est accepté. Les lectures `technologies(*)` restent compatibles avant migration. Le champ de projet reste une sélection d’identifiants explicite ; la reconnaissance d’un logo ne déduit jamais les technologies d’un projet.

La catégorie Studio explicite « Vidéo de motivation » est créée en FR/EN par 009 et sélectionnable dans `admin-creative-editor.tsx`. Le filtre dédié s’appuie sur son slug technique FR stable `video-de-motivation` via les jointures internes de catégories ; aucun nouveau format média, aucune classification par mot-clé, aucun produit dans Studio. Les filtres ordinaires restent compatibles.

`mobile-site-drawer.tsx` utilise un dialogue modal natif, panneau droit 50vw (390px max), fond cliquable, Échap, boucle de tabulation, restitution du focus et verrouillage du défilement. `project-filters.tsx` conserve les champs GET, avec options repliées sur mobile et ouvertes sur ordinateur ; la clé issue des filtres réinitialise correctement les champs après navigation.

## Catalogue administratif et identité privée

Le catalogue utilise un tableau HTML natif avec colonnes partagées, transformé en fiches lisibles sur mobile. `/api/admin/catalog/stats` est authentifié et effectue trois lectures PostgREST avec `count=exact` et `limit=0` : produits, projets/expérimentations, créations. Les totaux ne dépendent ni des filtres clients, ni de la liste limitée aux 200 dernières fiches.

`AdminShell` fournit `AdminProfileProvider` : chargement du profil privé, lien nom/avatar dans le header, mise à jour immédiate après sauvegarde. L’éditeur `admin-profile.tsx` réutilise les imports de la médiathèque ; les photos restent dans R2 privé et leur accès passe par les contrôles existants de `/api/media/`. La migration 011 ajoute `avatar_media_id` (FK avec suppression restreinte), `job_title` et `bio`. Aucun changement d’Auth, de rôle, d’activation, de MFA ou de politique de lecture publique. Le handler profil limite ses mutations à la ligne de la session (`adminId` et `authUserId`), valide les champs et le média, puis applique les champs en une seule écriture. Les identifiants, rôles et URLs arbitraires sont refusés. Les droits d’administration existants ne sont pas étendus.

Le nom public par défaut utilise une signature à deux lignes en Cormorant Garamond (« Le Studio », « Viral »), sans changer le blason ou les marques personnalisées configurées. Les ressources typographiques restent locales et la variante mobile conserve la place de Contact et du menu.

## Hero Studio

`studio-hero.tsx` garde le titre, l’introduction et le bouton publics. `studio-showcase.tsx` alterne dans le même emplacement le composant mécanique partagé (10 roues en rotation interne, pas un zoom) et `/images/logo-reveal_b03a1ecf.mp4`, fourni par le propriétaire, 720 × 1280, environ 10 secondes. La vidéo est présentée dans un cadre carré 1:1 en `object-fit: cover`, recadrée au centre en haut et en bas sans déformer le logo ; le fichier original vertical reste inchangé ; `studio-logo-poster.jpg` est une image extraite du même fichier.

L’alternance utilise 8 secondes de mécanisme puis la vidéo complète. Les boutons permettent de choisir une scène et de mettre les animations en pause. Lecture muette et inline ; pause hors écran/onglet masqué. Si la vidéo échoue, retour au mécanisme. La préférence système de réduction des mouvements empêche la lecture et l’alternance automatiques. La source MP4 n’est affectée qu’au premier passage demandé ; aucun chargement vidéo ajouté à l’accueil ou aux autres pages.

## Identité et design

Préserver les templates noir/charbon/or, le logo et l’en-tête public complets, la composition de l’accueil, le visage du portrait et le nom **SALAOU Souleyman Akorédé**. Le Studio utilise un traitement plus lumineux sans remplacer le mécanisme. Même design et libellés traduits en FR/EN. Pas d’informations légales, adresse ou immatriculation inventées.

## Sécurité

Supabase vérifie le jeton ; le serveur vérifie ensuite le profil administrateur actif et, dès qu’un facteur est vérifié, AAL2. Le cookie intermédiaire du login ne permet ni API privées ni import. Les mutations vérifient l’origine ; cookies HttpOnly/Secure en HTTPS/SameSite=Strict ; limites de fréquence et journal d’audit. Les rôles SQL authentifiés doivent également satisfaire les politiques AAL2 pour administrer directement.

`service_role` est réservé au serveur et contourne RLS : sa confidentialité reste essentielle. Le TOTP ne remplace pas les mises à jour, les sauvegardes et la sécurité du poste et des comptes hébergeurs. Aucun Cloudflare Access n’est activé par ce travail. Voir [Exploitation](EXPLOITATION.md) pour activation et récupération.
