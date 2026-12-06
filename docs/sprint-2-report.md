# Rapport de livraison — Sprint 2

**Date :** 5 décembre 2026  
**Statut :** implémentation effectuée; vérification technique et revue visuelle encore en attente.

## Réalisé

- Tokens centralisés : palette de marque, échelle typographique, espacements, rayons, ombre, durée, largeur de contenu et marges responsive.
- Inter et Space Grotesk embarquées localement sous forme de polices variables; fallbacks système définis.
- Composants de base réutilisables créés sans dépendance UI externe : bouton, champs texte et zone de texte, badge de statut.
- Variantes et états de boutons : primaire, secondaire, discret, danger, trois tailles, désactivé et chargement; styles hover, actif, focus visible et prise en charge du mouvement réduit.
- Champs avec labels reliés, aide et erreurs accessibles; badges avec libellé en plus du code couleur.
- Aperçu interactif ajouté à la page provisoire. Les trois actions de démonstration modifient uniquement un message local; elles ne simulent aucune sauvegarde.
- L'URL fournie pour GitHub a été consultée en lecture seule avec `git ls-remote`; aucune référence n'a été renvoyée. La configuration du remote local a échoué car `.git/config` est en lecture seule dans l'environnement. Aucun commit ni push n'a été fait.

## Validation effectuée

- Versions confirmées dans l'environnement de travail : Node.js `v26.14.0` et npm `11.17.0`, compatibles avec le minimum déclaré par le projet (`node >=22.23.0`).
- `npm ci` a échoué sur Windows avec `EPERM` en supprimant `node_modules/lightningcss-win32-x64-msvc/lightningcss.win32-x64-msvc.node` (fichier verrouillé ou accès refusé). La tentative a laissé `node_modules` incomplet.
- Suite à l'installation incomplète, `tsc.cmd` et `vite.cmd` ne sont plus présents; le build n'a pas pu démarrer. Le TypeScript réussi précédemment correspond à l'installation antérieure, avant cette tentative.
- Aucun test automatisé ajouté ou exécuté.

## Design QA

Le code prévoit les largeurs mobiles, focus clavier, états de bouton/champ, et `prefers-reduced-motion`. L'aperçu n'a pas pu être lancé dans un navigateur; composition, contraste rendu, tailles 1440/1024/768/390/360 px et console restent à vérifier. Le Sprint 2 ne peut donc pas être déclaré validé techniquement ni visuellement.

## Limitations

- Aucun rendu navigateur ni capture vérifiable.
- Les jetons et composants sont accessibles dans le code, mais leur apparence réelle et leurs interactions n'ont pas été validées dans un navigateur.
- Le remote GitHub n'est pas configuré localement; lors de la vérification précédente, le dépôt distant n'avait renvoyé aucune référence. Aucune publication n'a été faite.

## Suite proposée

Libérer le verrou sur le binaire `lightningcss` (fermer les processus Node/serveur de développement qui l'utilisent, puis relancer `npm ci`), confirmer `tsc --noEmit` et `npm run build`, lancer l'aperçu local, contrôler les cinq largeurs et les états clavier, puis corriger tout problème visuel. Le Sprint 3 (accueil public) sera proposé après cette revue et validation du propriétaire.
