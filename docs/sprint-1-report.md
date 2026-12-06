# Rapport de livraison — Sprint 1

**Date :** 5 décembre 2026  
**Statut :** partiellement terminé — vérification Worker bloquée par la version de Node disponible.

## Réalisé

- Application générée dans `web/` avec C3 2.75.4 et `create-vinext-app` 1.1.0; adaptateur vinext choisi conformément à la recommandation Cloudflare actuelle.
- App Router et handler serveur `GET /api/health` ajoutés.
- Page temporaire LSV créée pour identifier clairement le prototype et éviter de présenter le contenu d'exemple du scaffold comme le site final.
- Fondations CSS reprennent la palette LSV, une mise en page adaptative, un focus visible et la préférence de mouvement réduit.
- Lockfile npm créé; un dépôt Git a été initialisé à la racine du workspace.
- Instructions de développement dans `web/README.md`.

## Validation effectuée

- `npm install --no-audit --no-fund` : terminé, 210 paquets ajoutés.
- `npm run build` : tenté; arrêt avant compilation, car `@cloudflare/vite-plugin` exige Node.js 22.18.0 ou supérieur.
- Le paquet `cf@1.0.0-rc.7` verrouillé déclare Node `^22.23.0 || ^24.22.0 || ^26.12.0`; la version disponible est Node 22.14.0.
- npm a indiqué que les scripts d'installation de `workerd` ne sont pas autorisés. L'aperçu Worker pourra demander leur approbation avant exécution.

## Design QA

La page de contrôle suit la palette et les choix de mouvement du cahier des charges, et contient des règles mobile et focus clavier. L'application n'a pas pu être démarrée; les largeurs 1440, 1024, 768, 390 et 360 px n'ont pas été visualisées. Cette page n'est pas l'accueil final et aucune revue visuelle complète n'est revendiquée.

## Limitations

- Le build, l'exécution locale dans workerd et le endpoint n'ont pas été validés en runtime.
- Supabase, Auth et R2 ne sont pas configurés; aucun secret ni compte Cloudflare n'est disponible dans le workspace.
- Aucun déploiement n'a eu lieu.

## Étape proposée pour achever Sprint 1

1. Utiliser Node.js 22.23.0 ou supérieur et réinstaller proprement avec `npm ci`.
2. Relancer `npm run build`; s'il passe, approuver le script d'installation `workerd` après revue puis lancer `npm run start`.
3. Vérifier `/` et `/api/health` dans l'aperçu Workers local. Réévaluer l'adaptateur si vinext échoue sur une fonction requise.

Le propriétaire a explicitement demandé la poursuite avec le Sprint 2 avant la levée du blocage d'environnement; le rapport du Sprint 2 consigne les éléments qui restent à valider.
