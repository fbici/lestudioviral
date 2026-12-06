# Configuration externe avant activation

## Supabase

1. Créer le projet Supabase et exécuter les migrations `202612060001_catalog.sql`, `202612060002_offers_products.sql`, `202612060003_media.sql`, puis `202612060004_editorial_contact.sql`.
2. Copier `.env.example` vers `.env.local` dans `web/` et renseigner `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Créer le compte admin dans Supabase Auth et son profil `admin_users` actif lié par `auth_user_id`. Conserver la clé `SUPABASE_SERVICE_ROLE_KEY` uniquement dans les secrets serveur/Worker.
4. N'importer les seeds qu'en connaissance de cause : ils créent des brouillons privés, pas des projets publiés.

### Cloudflare Worker — variables de production

Les valeurs de `web/.env.local` servent au développement local uniquement. Dans Cloudflare, ouvrir le Worker `lestudioviral` → **Settings → Variables and Secrets**, puis ajouter `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` comme variables et `SUPABASE_SERVICE_ROLE_KEY` comme secret chiffré. Les secrets sont déclarés comme bindings requis dans `web/cloudflare.config.ts`; toute nouvelle clé secrète utilisée par le Worker doit aussi y être déclarée avec `bindings.secret()`. Après toute modification, créer une nouvelle version/déployer le Worker avant de retester la connexion sur `/bureau-prive-lsv-7c2a91e4f683b6d0/login`.

Si l'écran indique encore que la configuration est absente après ce déploiement, vérifier que les trois noms sont ajoutés à l'environnement **Production** du Worker réellement servi par le domaine, qu'aucune valeur n'est vide et que le déploiement actif inclut les bindings. Ne jamais publier ni envoyer `SUPABASE_SERVICE_ROLE_KEY`.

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
