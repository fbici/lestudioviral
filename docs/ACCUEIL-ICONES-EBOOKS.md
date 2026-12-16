# Accueil par catégories, icônes d’expertises et ebooks publics

## Problèmes reproduits dans le code

1. L’accueil parcourait cinq cartes prédéfinies, puis remplaçait leurs textes par les offres à l’index correspondant. Les catégories enregistrées n’intervenaient pas ; les offres manquantes laissaient apparaître des cartes génériques avec des icônes sans rapport.
2. La description complète des expertises était injectée dans les petites cartes. Les contenus réels longs allongeaient fortement la grille.
3. Aucun choix d’icône n’était enregistré. Le catalogue utilisait systématiquement `layers` et l’accueil utilisait ses propres icônes fixes.
4. `product_details.item_id` est une référence **unique** vers `catalog_items` : PostgREST peut donc renvoyer `product` sous forme d’objet pour cette relation un-à-un. Les lectures `product[0]` éliminaient alors le produit public et perdaient les champs commerciaux lors de sa réouverture dans l’éditeur. Les anciennes simulations utilisaient seulement des tableaux et ne couvraient pas cette forme réelle.
5. La page Boutique ne présentait que les deux portes d’entrée. `/produits` sélectionnait implicitement Le Studio Viral : les produits Academi Digital n’étaient pas visibles dans cette vue par défaut.

La régression est reproduite avec des réponses REST compatibles avec la relation réelle, **sans accès aux données du propriétaire en production**. Le statut, la date, la visibilité et les champs exacts de son ebook n’ont pas été interrogés ici.

## Nouveau comportement

### Accueil

- Une carte par catégorie active réellement liée à une expertise publiée, dans l’ordre de la taxonomie ; aucun classement par mots-clés.
- Jusqu’à cinq catégories en aperçu, avec un lien permanent **Toutes les expertises**. Les groupes supplémentaires restent dans le catalogue.
- Nombre d’offres du groupe, libellé de catégorie, illustration, icône et titre d’une offre représentative. Une offre « à la une » est privilégiée à l’intérieur de son groupe ; ce statut n’est pas obligatoire pour être visible.
- Le clic ouvre le catalogue filtré par l’identifiant de catégorie : `/expertises?categorie=…` ou `/en/expertise?categorie=…`.
- Les offres sans relation sont regroupées explicitement dans **Non classée / Unclassified**, en dernier. Une offre liée à plusieurs catégories participe à chacune ; elle ne duplique pas un groupe.
- En l’absence d’offres, invitation générale, pas de fausses cartes d’expertises prétendument publiées.
- Le mécanisme original et la composition principale de l’accueil sont conservés. Le titre de l’accueil est également adapté aux très petits écrans (320 px), où un débordement de quelques pixels a été détecté pendant la recette. L’ordre mobile est explicitement conservé : introduction, mécanisme, cartes d’expertises, principes, projets, puis sections suivantes ; les contenus ajoutés en bas ne remontent plus avant le mécanisme.

### Textes des cartes

L’accueil utilise un extrait de 140 caractères maximum, le catalogue 180, avec coupure à la limite d’un mot lorsque possible, nettoyage du balisage et limite visuelle de trois lignes. Les titres des aperçus d’accueil sont bornés à deux lignes. La description complète reste disponible sur la fiche ; aucune description enregistrée n’est raccourcie en base.

### Icônes

Douze icônes proposées dans le CMS avec aperçu et boutons radio natifs : polyvalent, développement, IA, mobile, photo/vidéo, image, réseaux, formation, automatisation, sécurité, collaboration et interfaces.

- Choix commun FR/EN, utilisé dans l’accueil, le catalogue et la fiche de l’expertise.
- Nom validé par une liste fermée dans l’API **et** une contrainte SQL. Aucun SVG ou HTML arbitraire accepté.
- Valeur neutre initiale `layers`, sans déduction automatique d’icône à partir du titre.
- Choix restauré en édition, remis au neutre lors d’une nouvelle expertise ; icône omise dans un ancien client = icône existante conservée.
- Sans migration, le CMS explique ce qui manque et n’envoie pas le champ. Le serveur refuse un choix d’icône si l’ancienne base risquerait de l’ignorer. Les autres champs restent modifiables et le catalogue reste lisible.

### Ebooks et produits

- Lecture commune des relations uniques : **objet, tableau historique ou absence de relation**. Appliquée aux dépôts publics et à l’éditeur produit.
- Boutique, couverture, prix, devise, FAQ et lien d’achat conservés lors de la relecture et du PATCH de l’éditeur.
- Les produits publiés peuvent apparaître dans les découvertes de l’accueil, dans la nouvelle sélection de la page Boutique, sur `/produits` et sur leur fiche.
- `/produits` affiche **les deux boutiques** par défaut. Les onglets Tout, Le Studio Viral et Academi Digital permettent de filtrer ; les anciens liens `?boutique=lsv` et `?boutique=academi-digital` sont conservés.
- La page Boutique présente jusqu’à six produits, avec un accès à la liste complète ; l’accueil en présente jusqu’à trois. Pas besoin d’être « à la une ».
- La classification de boutique et les destinations d’achat ne sont pas modifiées.
- Les règles restent strictes : **publié + public + date atteinte + traduction disponible**, et relation produit présente. Brouillons, publications futures, contenus privés et archivés ne sont pas exposés. Le repli FR indiqué sur le site EN est conservé.

## Mise en ligne

1. Sauvegarder la base selon la procédure habituelle.
2. Vérifier que les migrations précédentes sont appliquées, notamment **202612130003_service_categories.sql** pour les relations de catégories et 002 pour les illustrations.
3. Appliquer **`web/supabase/migrations/202612130004_service_icons.sql`**. Elle ajoute `icon_name` et remplace la fonction transactionnelle en conservant catégories, images et traductions.
4. Si nécessaire, rafraîchir PostgREST : `notify pgrst, 'reload schema';`.
5. Déployer le code de `main`.
6. Dans Expertises, vérifier les catégories et choisir l’icône de chaque offre. Les catégories non attribuées ne sont pas devinées par la migration.
7. Vérifier l’ebook publié sur `/produits`, sur l’onglet de sa boutique et sur sa fiche. Si les conditions de publication sont déjà réunies, **le correctif de lecture ne nécessite pas de recréer le produit**.

La migration d’icônes n’est pas nécessaire au correctif de lecture des ebooks. Aucune migration de données produits, suppression de contenu, modification de secrets ou modification de l’envoi contact/Brevo dans cette intervention.

**Aucune migration appliquée à Supabase de production, aucun déploiement Cloudflare déclenché manuellement, aucune connexion administrateur réelle ni aucun e-mail réel envoyé ici.**

## Validation

Rapports et captures dans `docs/validation-home-catalog/` ; données fictives explicitement signalées dans les captures isolées.

| Suite | Résultat |
| --- | --- |
| TypeScript + build de production | PASS |
| Régression bilingue du site compilé | 44 vues + bascule de langue/menu/mécanisme |
| Recette finale compilée accueil/catalogue | 30 vues à 1376/390/320 px, paramètres FR/EN et trois onglets de boutique |
| Dépôts publics et regroupement | 4 groupes : objet/tableau/null, publication, catégories, icônes, extraits |
| Véritables arbres des pages publiques et dépôts | 2 groupes : FR/EN et filtres de boutique, page Boutique et accueil |
| Interface ciblée réelle | 4 groupes : 1376/820/390/320 px, catégories, 12 icônes, enregistrement et PATCH produit |
| Véritable handler d’expertises dans workerd | 3 groupes : autorisation, catégories, icônes et ancienne base |
| PostgreSQL/PGlite isolé, toutes migrations | 15 groupes : transaction, droits, icônes, catégories, cycle de publication ebook |
| CMS isolé | 34 vues + 6 interactions |
| Catégories et repli éditorial | 4 groupes UI |
| Illustrations d’expertises | 16 vues + import/retrait/absence de migration |
| Contact / vérification anti-spam | 11 + 5 groupes, fournisseurs simulés |
| Repli éditorial / logo e-mail | 4 groupes |
| Locales et anciennes migrations | 3 groupes |
| Configuration du déploiement | PASS |

Les tests de pages utilisent les vraies fonctions de pages et les dépôts, avec des réponses REST simulées et des alias de navigation de test. Les tests du handler utilisent le vrai code API et ses validateurs mais simulent authentification et REST. Ils ne prouvent pas l’état actuel de la base de production. Les tests PostgreSQL couvrent aussi un ebook Academi Digital non « à la une », ses données commerciales, l’unicité de la relation et l’invisibilité des états brouillon/futur/archivé.

Commandes ciblées depuis `web/` avec Node 22.23 ou supérieur :

```sh
npm run typecheck
npm run build
npx tsx tests/contact/catalog-publication-check.ts
node tests/contact/publication-page-check.mjs
node tests/contact/services-handler-check.mjs
# Après lancement du harnais visuel sur 5174 :
node tests/contact/home-catalog-ui-check.mjs
# Avec @electric-sql/pglite installé, ou PGLITE_MODULE pointant vers son entrée :
node tests/cms/database-check.mjs
```
