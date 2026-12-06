# Rapport de livraison — Sprint 3 : accueil public

**Date :** 5 décembre 2026  
**Statut :** sections de l’accueil implémentées, TypeScript et build validés; design non validé par le propriétaire et revue multi-écrans à effectuer.

## Travail réalisé

- Remplacement de l’écran de prototype par l’accueil public du Studio Viral.
- Navigation avec ancres vers les sections et lien d’évitement vers le contenu.
- Hero typographique sur fond sombre, avec profondeur et formes abstraites dessinées en CSS, sans dépendance ni image de stock.
- Présentation du studio, quatre domaines d’expertise, espaces produits, studio créatif, carnet de création, journal et CTA communauté.
- Le carnet indique clairement que les projets seront publiés ultérieurement; aucun client, projet, résultat ni statistique fictifs n’ont été ajoutés.
- Les CTA dirigent vers le dépôt GitHub fourni. L’adresse de contact officielle et les liens Instagram/LinkedIn ne sont pas connus; ils ne sont donc pas inventés.
- Styles spécifiques desktop et mobile, focus visible, liens sémantiques et préférence `prefers-reduced-motion`.
- Métadonnées de la page mises à jour.

## Fichiers

- Modifiés : `web/app/page.tsx`, `web/app/globals.css`, `web/app/layout.tsx`.
- Créé : `docs/sprint-3-report.md`.
- Aucun fichier supprimé.

## Validation

- L’installation a échoué dans le dossier d’origine car Windows refuse de supprimer le binaire `lightningcss` utilisé/verrouillé.
- Copie de validation temporaire créée dans `web/.sprint3-validation/`; `npm ci` y a réussi sans toucher au dossier `node_modules` initial.
- `tsc --noEmit` : réussi.
- `npm run build` : réussi (build vinext/Cloudflare). Quelques avertissements de découpage dynamique vinext et de classification de routes restent affichés; aucune erreur bloquante.
- Aperçu local : `http://127.0.0.1:4173/`, réponse HTTP 200; les sections produits, studio créatif et journal sont présentes dans le HTML rendu.
- Aucun test automatisé ajouté ni exécuté.

## Design QA et limites

- Le propriétaire a indiqué que le design n’est pas encore satisfaisant. Cette version ajoute les sections demandées, mais reste une base de contenu et ne constitue pas une validation artistique.
- Les media queries couvrent les grands écrans, tablettes et mobiles; les états de focus et le mouvement réduit sont définis.
- Le navigateur graphique n’est pas disponible dans cet environnement. Les largeurs 1440, 1024, 768, 390 et 360 px, les contrastes visuels, le clavier réel et la console doivent encore être contrôlés manuellement sur l’aperçu local.
- Le menu mobile est remplacé par un accès contact compact; les ancres de navigation desktop ne sont pas encore proposées dans un menu déroulant.
- L’adresse e-mail et les URL des réseaux sociaux restent à fournir pour rendre ces accès disponibles dans l’interface.
- Les sections produits et journal sont des états éditoriaux « à venir »; le catalogue réel et les articles seront raccordés aux contenus administrables dans les sprints prévus.
- Les données de la page restent structurelles et statiques. Le raccordement au CMS/Supabase et au catalogue administrable n’est pas dans le périmètre de ce sprint.

## Suite

Revoir ensemble la direction visuelle, vérifier la page dans le navigateur aux cinq largeurs prévues, ajouter les coordonnées et liens sociaux officiels, puis corriger les problèmes relevés. Le Sprint 4 (catalogue et projets) sera proposé après validation explicite du propriétaire.
