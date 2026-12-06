# Configuration externe avant activation

## Supabase

1. Créer le projet Supabase et exécuter les migrations `202612060001_catalog.sql`, `202612060002_offers_products.sql`, `202612060003_media.sql`, puis `202612060004_editorial_contact.sql`.
2. Copier `.env.example` vers `.env.local` dans `web/` et renseigner `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Créer le compte admin dans Supabase Auth et son profil `admin_users` actif lié par `auth_user_id`. Conserver la clé `SUPABASE_SERVICE_ROLE_KEY` uniquement dans les secrets serveur/Worker.
4. N'importer les seeds qu'en connaissance de cause : ils créent des brouillons privés, pas des projets publiés.

## Turnstile et contact

- Créer un widget Cloudflare Turnstile pour les domaines de test et de production.
- Configurer `NEXT_PUBLIC_TURNSTILE_SITE_KEY` dans la partie publique et `TURNSTILE_SECRET_KEY` dans les secrets du Worker.
- `SUPABASE_SERVICE_ROLE_KEY` permet l'insertion des messages contact. Ne jamais la préfixer par `NEXT_PUBLIC_`.
- La notification par email n'est pas branchée. Les demandes sont conservées dans `contact_messages`.

## Cloudflare R2

- Créer le bucket `lsv-media`, associé au binding `MEDIA` de `web/cloudflare.config.ts`.
- Déployer le Worker avec les bindings de limitation déclarés par le projet.
- L'endpoint de téléversement nécessite également les variables Supabase secrètes et un profil admin actif.

## Avant publication légale

Compléter l'identité légale de l'éditeur, son adresse, les coordonnées, le responsable de publication, l'hébergeur, les finalités/durées de conservation et les voies de contact/exercice des droits. Les informations ne sont pas devinées par l'application.
