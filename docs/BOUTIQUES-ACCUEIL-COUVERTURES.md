# Boutiques, accueil et couvertures — livraison

## Changements
- `/boutique` (EN `/en/shop`) présente uniquement les deux boutiques : aucune liste de produits, aucune requête catalogue.
- Chaque boutique possède sa présentation et sa collection, sans onglets vers l’autre boutique. Un bouton permet de revenir au portail.
- `/produits` sans boutique valide renvoie au portail. Les liens de boutique existants `?boutique=lsv` et `?boutique=academi-digital` restent valides.
- Cartes partagées entre accueil et boutiques : vraie image, extrait de 160 caractères maximum, disponibilité/prix, boutons **Voir sur Chariow** et **Détails du produit**. Sans lien d’achat propre au produit, le premier ouvre sa boutique Chariow.
- Couverture : image dédiée en priorité, puis image liée au produit (rôle couverture, puis galerie). Une image cassée laisse essayer les autres images réellement liées. Aucun PDF/vidéo ni fausse couverture. La fiche détaillée utilise le même mécanisme.
- Le formulaire retrouve aussi les anciennes images liées en galerie ; enregistrer conserve la couverture et la relation média. L’import direct et la médiathèque restent disponibles.
- Accueil : au plus **3 ebooks**, mis en avant d’abord puis publications les plus récentes ; au plus **3 expertises distinctes**, sans répéter une expertise appartenant à plusieurs catégories. Les pages complètes restent disponibles.
- Les liens de navigation restants des sections principales de l’accueil sont des boutons. Design noir/or conservé, français/anglais et repli éditorial FR signalé conservés.
- Les créations restent au Studio ; aucun produit ajouté au Studio. Contact/Brevo inchangés.

## Vérification après déploiement
1. Déployer le dernier commit de `main` via votre procédure habituelle. **Aucune nouvelle migration pour cette livraison** ; les migrations antérieures déjà documentées restent nécessaires si elles manquent.
2. Ouvrir le portail Boutique : seulement ses deux présentations. Ouvrir chaque boutique : uniquement ses propres produits.
3. Ouvrir l’ebook existant dans le back-office : vérifier sa boutique et son image. Une image déjà liée en couverture/galerie est récupérée sans recréer l’ebook. Si aucun média n’est réellement associé, choisir/importer la vraie couverture, puis enregistrer.
4. Vérifier titre/slug FR, type produit/sous-type `ebook`, publié, public, date effective. Pour privilégier un ebook à l’accueil, activer sa mise en avant. Sinon la récence le départage ; l’accueil n’affiche jamais plus de trois ebooks.
5. Vérifier la couverture, le prix, la boutique et les deux boutons, sur mobile et ordinateur, en FR et EN.

## Recette locale
- TypeScript + build de production.
- Repositories et pages réels avec réponses REST simulées : couverture dédiée/ancienne galerie, filtrage ebook, limite/ordre, séparation des boutiques, portail sans produits, redirections, projets et traduction.
- 12 vues peuplées à 320/390/820/1376 px, boutons, extraits courts, images décodées et absence de débordement ; récupération d’image cassée et sauvegarde du formulaire réel.
- 30 vues compilées accueil/catalogue/portail/boutiques à 320/390/1376 px.
- 44 vues publiques bilingues : mêmes modèles, liens localisés, conservation des paramètres au changement de langue, menu mobile et mécanisme animé préservés.
- 11 contrôles contact/email : aucun envoi réel.
- Cinq parcours du formulaire partagé et routage ; régressions du catalogue/de la publication ; gestionnaire média exécuté dans workerd ; migrations/RLS testées dans une base isolée.
- Rapports et captures : `docs/validation-storefront/`, `docs/validation-home-catalog/`.

**Limites :** aucune consultation de votre ebook de production, aucune migration/déploiement en production ni envoi d’email. La correction couvre les parcours constatés dans le code et reproduits localement ; elle ne prouve pas que l’image existe encore dans votre stockage réel. Les captures de recette utilisent des données de test, pas votre couverture.
