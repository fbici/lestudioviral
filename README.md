# Le Studio Viral

Application publique et espace d'administration du Studio Viral, développée avec React 19, Vinext/Vite et Cloudflare Workers.

## État actuel

- Refonte publique et administration intégrée sur `main`.
- Accueil, pages publiques FR/EN, projets, produits, expertises, journal, boutique, contact, pages légales et 404.
- Administration : tableau de bord, catalogue, articles, catégories, pages CMS, témoignages, paramètres, audit, redirections, utilisateurs, messages et médiathèque.
- Identité de marque chargée depuis `site_settings`.
- Éditeur d'articles Markdown, aperçu sécurisé et import d'images.
- Journal d'audit, filtres, pagination et export CSV côté interface.
- Aucun secret Supabase, Turnstile ou Cloudflare n'est stocké dans le dépôt.

## Dernières corrections

Contact Turnstile diagnostiqué, expertises illustrées et templates FR/EN harmonisés : [déploiement, migration et validation](docs/CONTACT-EXPERTISES-I18N.md).

Widget Turnstile existant : [clé publique raccordée, secret à configurer et validation réelle](docs/TURNSTILE-WIDGET-EXISTANT.md).

## Configuration

Les valeurs de production sont configurées dans Cloudflare Workers. Elles ne doivent pas être ajoutées au code ou au dépôt.

Variables publiques :

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`

Secrets serveur :

- `SUPABASE_SERVICE_ROLE_KEY`
- `TURNSTILE_SECRET_KEY`

Pour le développement local, copier `web/.env.example` vers `web/.env.local` puis renseigner les valeurs. Ce fichier est ignoré par Git.

Supabase doit avoir les migrations `202612060001_catalog.sql`, `202612060002_offers_products.sql`, `202612060003_media.sql` et `202612060004_editorial_contact.sql` appliquées. Le compte administrateur doit avoir un profil actif dans `admin_users`.

Cloudflare doit fournir le binding R2 `MEDIA` vers le bucket `lsv-media`, ainsi que les bindings de limitation déclarés dans `web/cloudflare.config.ts`.

## Vérifications

Les validations suivantes ont été exécutées avec succès :

- `npm run typecheck`
- `npm run build`
- 28 vues publiques sur desktop/mobile
- 28 vues administration sur desktop/mobile
- 18 contrôles de seconde passe
- Aucun débordement horizontal
- Aucun JavaScript non intercepté

Les suites visuelles isolées utilisent des données fictives. Elles ne remplacent pas une recette avec les vrais services Supabase, Turnstile, R2 et Cloudflare.

## Commandes

```powershell
cd web
npm ci
npm run typecheck
npm run build
npm run start -- --host 0.0.0.0 --port 5173
```

Tests visuels isolés :

```powershell
cd web
npm run test:visual:serve
npm run test:visual:admin
npm run test:visual:second
npm run test:visual:public
```

## Contact Brevo et animations

L’envoi du formulaire utilise désormais l’API transactionnelle Brevo. Ajoutez le secret Worker `BREVO_API_KEY` et validez l’expéditeur `lestudioviral@gmail.com` dans Brevo (ou configurez une adresse de domaine authentifiée). Les demandes restent sauvegardées dans l’administration ; aucune migration supplémentaire n’est nécessaire pour cette notification.

Consultez le [guide Brevo, journal et animations](docs/BREVO-JOURNAL-ANIMATIONS.md) pour la configuration, le template, les tests et les limites de validation.

Le [correctif Cloudflare et journal de l’accueil](docs/CORRECTIF-DEPLOIEMENT-ACCUEIL.md) documente l’alignement du réglage Issues et les cartes adaptatives de la page d’accueil.

Le [guide contact et couvertures](docs/CONTACT-COUVERTURES.md) précise l’activation Turnstile, le formulaire révisé et l’affichage de la couverture enregistrée sur l’accueil, le journal et le détail.

## Pages publiques et catégories d’expertises

Le [guide des pages publiques, publications EN et catégories](docs/PAGES-PUBLICATIONS-CATEGORIES.md) décrit les améliorations, les limites Gmail et juridiques, les tests et la migration **202612130003_service_categories.sql** à appliquer avant de classer les expertises existantes.

Le [correctif accueil, icônes et ebooks](docs/ACCUEIL-ICONES-EBOOKS.md) détaille la sélection par catégories sur l’accueil, la migration **202612130004_service_icons.sql**, le correctif de lecture des produits et les tests de publication.

## Documentation technique

- [Architecture](docs/architecture.md)
- [Configuration externe](docs/external-setup.md)
- [Première configuration](docs/premiere-configuration.md)
- [Configuration du catalogue](docs/catalog-setup.md)
- [Direction artistique](docs/design-system.md)
- [Commandes du front](web/README.md)
