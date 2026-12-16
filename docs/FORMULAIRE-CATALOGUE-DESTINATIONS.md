# Formulaire commun : types, destinations et actions du propriétaire

## Répartition confirmée

| Saisie dans le formulaire Projets / Produits | Destination publique principale |
| --- | --- |
| Type « Produit / ebook », type de produit `ebook` | Boutique → Produits → fiche de l’ebook |
| Type « Produit / ebook », autre type de produit | Boutique → Produits → fiche produit |
| Type « Projet » | Projets |
| Type « Création du studio » | Studio |
| Type « Expérimentation » | Projets, filtre Expérimentation |

Un ebook est un **sous-type de produit**, pas un nouveau type principal. Les Expertises sont toujours gérées dans leur rubrique distincte.

La proposition temporaire d’ajouter des produits au Studio a été annulée avant commit, conformément à la clarification du propriétaire. Aucun composant Studio/produits ni filtre produit ajouté au Studio.

## Vérification et correctifs

- Formulaire commun vérifié sur les cinq parcours : ebook, autre produit, projet, création, expérimentation.
- Les champs commerciaux (boutique, type de produit, disponibilité, prix/devise, lien d’achat, FAQ) sont propres aux produits. Les traductions, médias, catégories, liens et règles de publication passent par les validateurs et la transaction existants.
- Rappel de destination ajouté au formulaire selon le type sélectionné, avec les conditions Publié + Publique + FR renseigné. Le type est fixé après création pour éviter des relations orphelines ; ce comportement existant est conservé et expliqué.
- Vidéo/audio/PDF choisis dans la médiathèque reçoivent désormais leur rôle correspondant, comme les fichiers importés directement. Avant le correctif, ils recevaient tous `gallery`, ce qui pouvait les rendre introuvables dans le bon filtre Studio.
- Les filtres Studio exigent désormais un média du rôle demandé pour inclure la création ; les cartes sans média correspondant ne restent plus dans les résultats filtrés.
- La page Projets ne mélange plus par défaut les produits/ebooks et les créations : elle demande projets + expérimentations. Les filtres publics correspondants restent disponibles. Le dépôt de détail générique reste utilisable par les liens de créations du Studio.
- La page Projets transmet maintenant la vraie locale au dépôt (EN prioritaire, sinon FR publié explicitement signalé), au lieu de forcer FR.
- Avertissement dans la galerie : les médias liés deviennent publics après publication. Pour un ebook payant, utiliser la couverture et le lien d’achat ; ne pas y mettre le PDF intégral à vendre.

## À faire côté propriétaire — anciens réglages

1. Appliquer **uniquement les migrations manquantes**, dans l’ordre des fichiers. Pour les expertises :
   - `202612130002_service_illustrations.sql` si les illustrations ne sont pas encore installées ;
   - `202612130003_service_categories.sql` pour les catégories ;
   - `202612130004_service_icons.sql` pour les icônes.
   Les migrations précédentes, dont `202612130001_cms_complete.sql`, doivent déjà être installées. Sauvegarder avant migration. Ne pas réexécuter aveuglément des migrations déjà appliquées.
2. Si nécessaire, rafraîchir PostgREST : `notify pgrst, 'reload schema';`.
3. Déployer le dernier `main`. Le correctif de lecture des ebooks (relation produit objet/tableau) nécessite le code à jour, **pas une migration supplémentaire des produits**.
4. Dans Expertises, attribuer les vraies catégories, choisir les icônes et vérifier les illustrations. Sans catégorie, une offre reste Non classée ; les choix ne sont pas devinés.
5. Pour l’ebook existant : vérifier Type Produit / ebook, sous-type `ebook`, bonne boutique, titre et slug FR, statut Publié, visibilité Publique. Une date future n’est pas encore visible. Renseigner couverture et lien d’achat. Inutile de recréer le produit ; « À la une » n’est pas obligatoire.
6. Pour les créations déjà associées à des vidéos/sons/PDF depuis la médiathèque, vérifier leurs anciens rôles puis enregistrer si besoin : le correctif ne réécrit pas automatiquement les données existantes.

Aucune nouvelle migration SQL pour la présente vérification. Aucun accès à la session CMS ou à la base de production, aucune modification des secrets, aucun déploiement Cloudflare ou envoi d’e-mail réel effectué ici.

## Tests exécutés

- TypeScript et build de production : PASS.
- Véritable formulaire : 5 créations simulées, champs conditionnels, destinations, payloads et rôles des médias : PASS.
- Validateurs / dépôts : 2 groupes de routage et conditions de publication : PASS.
- Validation CMS générale : PASS.
- Vraies fonctions des pages publiques avec REST simulé : 3 groupes, dont les requêtes FR/EN de Projets et les produits des deux boutiques : PASS.

Rapports : `docs/validation-catalog-form/{routing,ui}.json` et `docs/validation-home-catalog/pages.json`. Tests isolés sans données de production.
