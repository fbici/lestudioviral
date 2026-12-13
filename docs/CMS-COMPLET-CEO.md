# Livraison CMS & présentation du fondateur — Le Studio Viral

## État de la livraison

Travail réalisé sur la branche `feat/cms-complet-ceo`, à partir de `main` **c6f3c96588172f83fa8d9c878abf0b4fa2e13507**. Un nouveau `git fetch origin` a confirmé que cette base était toujours la dernière version distante au moment du contrôle.

**Le code et la migration sont livrés. La migration n’a pas été appliquée à votre Supabase et aucun déploiement en production n’a été effectué depuis cet environnement.** Les clés Supabase de service, les secrets Turnstile et l’accès au stockage R2 de production ne sont pas disponibles ici. Ne pas confondre les tests locaux avec une recette de votre environnement en ligne.

## Ce qui a été ajouté

### Contenus du site

Dans l’administration, ouvrir **Contenus du site** :

- choisir l’une des 11 pages françaises existantes ; l’accueil, les projets et le journal disposent aussi de leur variante anglaise existante ;
- éditer le titre et l’introduction de la page ;
- ouvrir **Textes, images et liens existants** pour modifier les champs éditoriaux recensés dans la composition actuelle, sans remplacer cette composition ;
- importer une image directement, ou choisir un fichier de la médiathèque ;
- créer des sections texte, image + texte, cartes, FAQ ou appel à l’action ; les ordonner, les masquer et les retirer ;
- enregistrer un brouillon, publier ou retirer la personnalisation publiée.

Le choix **Navigation & pied de page** gère les libellés/destinations de navigation, la présentation et la localisation du pied de page et ses liens de boutiques/WhatsApp, en français et anglais. Le logo, le nom et le slogan restent dans **Paramètres → Identité**. Les libellés purement fonctionnels des formulaires, les icônes et la structure responsive restent du code d’interface, pas des blocs éditoriaux déplaçables.

Les brouillons et les publications sont séparés en base. Modifier un brouillon ne modifie pas la page publique avant publication. Retirer une personnalisation rétablit les contenus de base ; cela ne dépublie pas la route du site. Les sections CEO/accueil livrées font partie de ces contenus de base et peuvent être masquées dans un document publié.

**Pages CMS** conserve son rôle distinct : création de nouvelles pages éditoriales accessibles par leur slug. Pour les routes prédéfinies (accueil, boutique, etc.), utiliser **Contenus du site** plutôt que créer une page portant le même slug.

### Catalogue et expertises

- Éditeur unifié pour projets, produits/ebooks, créations et expérimentations.
- Contenus FR/EN, contexte, objectifs, solution, fonctionnalités, public cible et champs SEO.
- Upload de couverture produit, galerie, vidéos/audio/PDF, associations aux catégories, technologies, liens et FAQ.
- Prix, devise, boutique et disponibilité des produits.
- Brouillon, publication, programmation et archivage ; visibilité et avancement.
- Nouvel écran **Expertises** pour créer/modifier les services affichés sur le site et dans les cartes de l’accueil.

Les enregistrements catalogue, expertise, article et personnalisation de page utilisent des fonctions PostgreSQL transactionnelles : les modifications relationnelles et leur audit sont enregistrés ensemble. Ce mécanisme ne prétend pas rendre atomiques les anciennes opérations de tous les écrans génériques ni les écritures R2, qui relèvent d’un autre service.

### Journal et médiathèque

- Éditeur d’article FR/EN, Markdown sécurisé, aperçu, couverture par upload/médiathèque, catégories, SEO et programmation.
- Couvertures affichées sur les articles et dans les listes du journal.
- Mise à jour des textes alternatifs et suppression de médias depuis la médiathèque.
- Suppression refusée si le média est référencé dans les contenus contrôlés ou protégé par une clé étrangère.
- Aperçu authentifié des médias non publiés ; l’accès anonyme reste soumis aux politiques de publication.
- Cache des médias privés désactivé ; contrôle d’accès réévalué pour les médias publics.

### Présentation et design

L’accueil existant et son mécanisme rotatif sont conservés. Les ajouts présentent la démarche, les ressources, le fondateur et une FAQ. Produits, articles et témoignages alimentent les découvertes lorsque des contenus sont publiés ; aucun faux témoignage ni chiffre de réussite n’a été ajouté.

Les titres et marges hautes des pages intérieures ont été réduits, les pré-titres décoratifs supprimés dans les zones concernées et les contrôles d’administration harmonisés.

La page À propos présente **SALAOU Souleyman Akorédé**, fondateur/CEO, analyste-programmeur, développeur web/mobile et créateur de contenu/produits numériques, sans diplôme ni réalisation inventés.

Portrait intégré : `web/public/images/ceo-souleyman.png`. La zone du logo mural a été retouchée à partir du logo existant. Pour garantir la consigne sur le visage, la version finale est un montage local conservant l’image d’origine en dehors de la zone murale. Le contrôle des pixels de la zone protégée figure dans `docs/validation-cms/portrait-check.json`.

## Mise en service — ordre recommandé

1. Sauvegarder votre base et vos contenus ; tester d’abord sur un environnement Supabase de préproduction.
2. Vérifier que les quatre migrations historiques du dépôt sont déjà appliquées.
3. Appliquer **une seule fois** `web/supabase/migrations/202612130001_cms_complete.sql`, via votre procédure de migrations ou l’éditeur SQL Supabase. Le fichier contient sa propre transaction. Ne pas rejouer les migrations historiques sur une base existante.
4. Vérifier les variables publiques `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, et les secrets Worker `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`. La clé de service reste exclusivement côté serveur. Vérifier la liaison R2 `MEDIA` et les liaisons de limitation de débit prévues dans `cloudflare.config.ts`.
5. Depuis `web`, avec **Node ≥ 22.23.0**, lancer `npm ci`, `npm run typecheck`, puis `npm run build` et votre déploiement habituel.
6. Effectuer la recette ci-dessous avec un compte administrateur actif, puis dans une fenêtre privée non connectée.

**Appliquer la migration avant de déployer ce code** : les nouvelles requêtes de journal et les éditeurs utilisent ses tables/colonnes/fonctions. Si la migration manque, les éditeurs signalent une indisponibilité et les listes concernées peuvent rester vides.

### Recette indispensable sur vos services réels

- Créer un produit en brouillon, importer une vraie couverture, le publier puis ouvrir sa fiche sans session admin.
- Créer un service publié et vérifier l’index Expertises, sa fiche et les cartes de l’accueil.
- Modifier un texte existant et la présentation du CEO ; enregistrer le brouillon, vérifier que le public ne change pas, puis publier.
- Créer un article avec couverture/catégorie, vérifier son index et sa fiche.
- Programmer une publication future, vérifier son invisibilité avant l’échéance et son apparition après rechargement à l’échéance.
- Vérifier qu’un média uniquement en brouillon est inaccessible anonymement ; publier puis retirer ses usages pour vérifier le cycle complet.
- Vérifier qu’une suppression d’image utilisée est refusée.
- Envoyer le formulaire Contact avec votre configuration Turnstile réelle et vérifier sa réception dans Messages.
- Contrôler les rôles, les langues et les liens des boutiques avant validation finale.

## Validation effectuée ici

| Contrôle | Résultat et portée |
|---|---|
| Types TypeScript | Réussi après génération des types Worker |
| Build Vinext/Vite | Réussi ; avertissement connu de classification statique des routes Vinext |
| Public | 28 vues : 14 routes × 2 largeurs, en-tête/logo communs, menu mobile, 404, rotation et réduction des animations |
| Sécurité HTTP sans session | 7 endpoints admin refusent l’accès ; redirection de l’administration vers la connexion |
| Administration | 34 vues : 17 écrans × 2 largeurs ; 6 scénarios d’interaction, réponses API **simulées** |
| PostgreSQL | Les 5 migrations exécutées dans PGlite/PostgreSQL isolé ; 10 groupes de contrôles (RLS, brouillons, publication, rollback, médias et relations) |
| Validation des données | Liens non sûrs, limites documentaires, langues/slugs, dates, prix, médias et programmation contrôlés |
| Visage | Pixels identiques à l’original dans la zone protégée |

Rapports JSON et captures : `docs/validation-cms/`. Les jeux de données d’interface sont fictifs et ne sont pas ajoutés à la base métier. Les tests SQL n’utilisent pas votre Supabase. L’import d’image de la recette d’interface simule le retour HTTP ; seul votre test connecté permettra de valider le stockage R2 réel et l’intégration PostgREST en production.

### Relancer les tests

Dans `web`, après `npm ci` :

```bash
npm run typecheck
npm run build
# Aperçu public dans un terminal dédié
npm run start -- --host 0.0.0.0 --port 5173
# Puis, séquentiellement pour éviter de saturer la mémoire
node tests/cms/public-suite-check.mjs
# Harness de composants dans un autre terminal
npm run test:visual:serve
node tests/cms/admin-suite-check.mjs
npx --yes tsx@4.21.0 tests/cms/validation-check.ts
# Dépendance de test uniquement, sans modifier les manifests du projet
npm install --no-save --package-lock=false @electric-sql/pglite@0.3.14
node tests/cms/database-check.mjs
```

Limites techniques connues : les listes d’édition catalogue/articles chargent jusqu’à 200 entrées et la sélection de médiathèque jusqu’à 100 fichiers récents ; une pagination sera nécessaire au-delà. La publication programmée repose sur une date future et un filtre de lecture, sans tâche planifiée : le contenu devient disponible à la prochaine requête admissible. R2 et PostgreSQL ne partagent pas une transaction ; une erreur de nettoyage R2 après suppression est signalée. Les anciennes écritures directes des paramètres et les opérations externes doivent être évitées pendant une suppression concurrente de média.

## Récupération dans VS Code

Le bundle Git incrémental contient les deux commits de cette livraison, avec les sources, le portrait et les preuves de validation, sans dépendances ni secrets. Il nécessite un clone contenant déjà la base `c6f3c96588172f83fa8d9c878abf0b4fa2e13507` (un `git fetch origin` peut la récupérer). Ne pas remplacer un dossier de travail contenant des modifications non sauvegardées.

Depuis un clone local propre :

```bash
git fetch /chemin/lestudioviral-cms-ceo.bundle feat/cms-complet-ceo
git switch -c integration-cms-ceo FETCH_HEAD
# Après revue et recette
git push -u origin integration-cms-ceo
```

Le push de `feat/cms-complet-ceo` a été tenté et a échoué : authentification GitHub HTTPS absente (`could not read Username`). Les commits sont locaux ; aucune publication distante n’est annoncée. Aucun secret ne doit être ajouté à l’archive ou au dépôt.
