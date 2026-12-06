# Rapport de livraison — Sprint 4 : catalogue et projets

**Statut :** modèle et lecture publique implémentés; TypeScript et build validés. Migration Supabase non encore appliquée à un projet réel.

## Livré

- Schéma catalogue : items hybrides, traductions FR/EN, statuts de publication et d’avancement, catégories, tags, technologies, liens et relations.
- Politiques RLS : lecture publique limitée aux items publiés et publics; écriture réservée au profil administrateur actif.
- Préremplissage des 23 contenus initiaux fournis, en brouillons privés, FR uniquement. Aucun n’est publié et aucune image, URL commerciale ou prix n’est inventé.
- Routes `/projets` et `/projets/[slug]` alimentées par Supabase REST avec recherche, filtres type/catégorie/technologie/année/avancement/mise en avant, tri et pagination.
- Accueil connecté aux trois projets mis en avant, avec état vide tant que rien n’est publié.
- Fiches détaillées n’affichent que les sections renseignées; liens externes limités à HTTP(S); fiche absente/non publiée renvoie la page 404 du routeur.
- Configuration sans secret dans `web/.env.example` et instructions dans `docs/catalog-setup.md`.

## Fichiers principaux

- `web/supabase/migrations/202612060001_catalog.sql`
- `web/supabase/seed/catalog-drafts.sql`
- `web/lib/supabase/public.ts`
- `web/features/catalog/`
- `web/app/projets/`
- `web/app/page.tsx`, `web/app/globals.css`
- `docs/catalog-setup.md`

## Vérifications et limites

- `tsc --noEmit` : réussi.
- `npm run build` : réussi; avertissements non bloquants de découpage vinext et classification statique des routes.
- Routes vérifiées à l’aperçu local : accueil et catalogue renvoient 200; page de projet absent/non publié utilise `notFound()`.
- La migration doit encore être exécutée dans Supabase. Les filtres/relations RLS doivent être vérifiés contre ce vrai projet; aucun identifiant Supabase n’était disponible.
- La passe design est volontairement reportée à la collaboration demandée avec le propriétaire.
