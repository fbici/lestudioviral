# Mise en place du catalogue

1. Créer un projet Supabase.
2. Exécuter dans l’ordre les migrations `202612060001_catalog.sql`, `202612060002_offers_products.sql`, puis `202612060003_media.sql` dans l’éditeur SQL Supabase.
3. Copier `web/.env.example` vers `web/.env.local`, puis renseigner l’URL Supabase et la clé `anon` publique.
4. Importer manuellement `web/supabase/seed/catalog-drafts.sql` et `web/supabase/seed/service-drafts.sql` si les brouillons initiaux doivent être préchargés. Les scripts sont idempotents et ne publient aucun contenu.
5. Ne jamais saisir une clé `service_role` dans une variable `NEXT_PUBLIC_*` ou dans le navigateur.

Les routes publiques ne renvoient que les items `published`, de visibilité `public`, dont la date de publication est atteinte. Une absence de configuration ou de contenu affiche un état vide; aucune donnée de démonstration n’est injectée.

Le Worker attend un bucket R2 `lsv-media` (binding `MEDIA`). Créer ce bucket dans Cloudflare avant le déploiement pour activer la livraison des médias. La route `/api/media/...` vérifie d’abord dans Supabase que le fichier est rattaché à un contenu public avant de le lire dans R2.

## Limites de cette première migration

- La migration SQL doit être appliquée sur un vrai projet Supabase pour valider le schéma et les policies avec PostgreSQL.
- Le compte administrateur est provisionné dans Supabase Auth séparément; la table `admin_users` doit ensuite recevoir le profil associé.
- Les tables détaillées des services, produits commerciaux, studio, blog, formulaires et médias seront complétées avec les écrans correspondants.
