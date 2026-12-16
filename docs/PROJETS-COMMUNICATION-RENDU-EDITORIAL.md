# Communication des projets et rendu éditorial

## Ebook : « À propos »
- Le texte existant est conservé. Aucune ressaisie et aucune modification en base pour obtenir le nouveau rendu.
- Introduction mise en valeur, rythme de lecture, colonnes adaptatives et listes présentées en cartes noir/or.
- Une énumération de **trois lignes courtes ou plus après une phrase terminée par « : »** est reconnue même si elle a été collée avec des lignes vides. Cela couvre notamment les huit domaines du guide montré en capture.
- Les paragraphes sans indice d’énumération ne sont pas arbitrairement transformés en listes. Le Markdown explicite reste pris en charge. Aucun texte marketing n’est inventé et aucun HTML brut n’est injecté.

## Projet : une seule fiche, deux communications
Dans le formulaire partagé du back-office, choisir **Projet** (ou Expérimentation pour ce type de réalisation).

### Pendant le développement
1. Renseigner titre, slug, résumé public et les images souhaitées. Import direct de la couverture ou médiathèque ; les autres images se gèrent dans la galerie.
2. Choisir **En développement**, **Prévu** ou **En pause**. À la création d’un nouveau projet, « En développement » est sélectionné automatiquement.
3. Pour communiquer publiquement, choisir **Publié** + **Publique**, avec une date effective. Un brouillon, contenu privé, archivé ou programmé dans le futur ne devient pas visible pour autant.
4. Le visiteur voit le titre, le résumé et les images. La zone de description complète est remplacée par un encadré clair annonçant la mise en production à venir. Les objectifs, la solution et les fonctionnalités détaillées ne sont pas affichés dans cette présentation.
5. Le bouton **Accéder au projet** ouvre la page d’attente du projet, avec le mécanisme brisé adapté de la référence fournie, un message explicite et des boutons de retour. Même si un lien de test est enregistré, ce bouton ne l’ouvre pas pendant le développement.

### Au lancement
1. Réouvrir la même fiche ; ne pas recréer le projet.
2. Sélectionner **Terminé / en production**.
3. Compléter la description et les autres champs, puis ajouter le libellé et l’URL publique dans **Liens du projet**. Un lien partiellement renseigné provoque un message de validation au lieu de disparaître silencieusement.
4. Enregistrer. La description complète et les liens publics sont affichés ; les images restent associées. Sans lien public, une page d’attente indique honnêtement que le lien n’a pas encore été communiqué.
5. Une ancienne URL d’attente renvoie ensuite vers la présentation canonique si un lien est disponible.

Les anciennes fiches « Non précisé » conservent leur présentation complète pour éviter de masquer leurs contenus sans décision de votre part. Choisir explicitement un état de développement pour activer la communication d’attente.

**Important :** l’avancement pilote la présentation du site ; ce n’est pas un dispositif de confidentialité. Ne pas placer d’informations confidentielles ni de liens secrets dans une fiche publique. Utiliser Brouillon/Privée pour les informations qui ne doivent pas être publiées.

## Images, lien indisponible et vraie 404
- Couverture et galerie : rendu public vérifié, avec images uniquement comme couverture, priorité à la vraie couverture, puis ordre enregistré des images.
- Page d’attente plein écran : image en fond sur toute la fenêtre, sans header, footer, filigrane ni commandes de défilement du site ; texte sur un panneau sombre contrasté et boutons de retour accessibles. La fiche projet normale conserve son en-tête et son pied de page, rétablis immédiatement au retour.
- Adresse de la page d’attente : `/projets/{slug}/access` ou `/en/projects/{slug}/access`, limitée aux projets/expérimentations publiés ; exclue de l’indexation.
- Le même univers de mécanisme brisé est repris pour la vraie 404, avec **404**, le message de page introuvable et le retour à l’accueil. Les textes et boutons sont du HTML, pas du texte incrusté dans l’image : ils restent adaptatifs et traduits.
- Une adresse inconnue, un produit ou une création du Studio ne se fait pas passer pour un projet. Les accès introuvables restent de vraies réponses HTTP 404.

## Contrôles exécutés
- TypeScript et build de production : validés.
- 30 vues peuplées FR/EN à 320/390/1376 px : ebook brut, projet en développement, projet terminé, page d’attente et 404 ; images chargées, absence de débordement, bons boutons et contenu attendu.
- Formulaire projet réel : POST de création avec description et import de couverture, réouverture, PATCH d’avancement et ajout du lien ; médias conservés.
- Base PostgreSQL isolée : RPC existante, titre/description/avancement/lien/couverture/galerie, publication et republication ; RLS vérifiée pour les brouillons, dates futures et archives, y compris les images associées.
- Pages FR/EN réelles et repositories : états de disponibilité, redirection après lancement, filtrage par type, publication, ordre des images et liens sûrs.
- 20 vues du site compilé : accueil, projets, accès inexistants et 404, en FR/EN/mobile/ordinateur ; image de référence servie correctement.
- Régressions : formulaires partagés (5 parcours), storefronts (12 vues), accueil/catalogue, fallback éditorial FR, validation CMS et 18 vues de la recette générale du back-office et des détails publics.

Rapports et captures : `docs/validation-project-communication/` ; recette SQL : `docs/validation-cms/database-check.json`.

## Mise en ligne
Déployer le dernier commit de `main` avec la procédure habituelle. **Aucune nouvelle migration** pour cette livraison : les champs d’avancement, liens et relations médias existaient déjà. Les migrations antérieures restent à appliquer uniquement si elles manquent encore sur votre base.

Aucune modification du contact, du destinataire Gmail ou de Brevo. Aucun déploiement, envoi d’email ni modification de vos données de production effectué par cette recette. Les projets et images des captures de test sont fictifs ; la 404 compilée montre le rendu réel de l’interface locale.
