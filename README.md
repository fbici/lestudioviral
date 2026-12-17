# Le Studio Viral

Site public bilingue et backoffice de **Le Studio Viral** : React 19, TypeScript, Vinext/Vite sur Cloudflare Workers, Supabase et R2.

## Démarrer

Node.js `>=22.23.0`, npm `11.17.0`. Dans `web/` :

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm start -- --host 0.0.0.0 --port 5173
```

Configurer les variables locales dans `web/.env.local` (ignoré par Git), jamais de secrets dans le dépôt. Le déploiement `npm run deploy` nécessite le compte Cloudflare, les bindings et les secrets configurés ; une compilation ou un push ne prouve pas qu’un déploiement a eu lieu.

## Documentation maintenue

- [Exploitation, configuration, migrations et récupération MFA](docs/EXPLOITATION.md)
- [Architecture actuelle et règles de publication](docs/ARCHITECTURE.md)

Les anciens guides par étape et captures de validation ont été retirés pour éviter l’accumulation et les instructions dépassées. Ils restent dans l’historique Git, sans réécriture de celui-ci. Les **tests et migrations SQL sont conservés**. Les rapports/captures sont régénérables dans `docs/validation*/`, désormais ignorés par Git.

## Fonctionnalités

- Pages FR/EN, projets, expertises, journal, contact et pages légales.
- Deux boutiques ; produits et ebooks dans Boutique, créations dans Studio.
- Formulaires Studio spécialisés : musique avec audio importé, vidéo externe avec couverture et jusqu’à deux liens de plateformes détectées automatiquement, série unique avec affiche/nombre d’épisodes et les mêmes possibilités pour l’épisode 1.
- Hero Studio : alternance mécanisme animé (8 s) / vidéo du logo (durée complète, environ 10 s). Commandes manuelles, pause, son coupé, affichage carré 1:1 avec recadrage centré du fichier vertical, sans déformation ; pas d’alternance automatique si réduction des mouvements demandée. Aucune autre page ne charge cette vidéo.
- Administration, import de médias, journal d’audit, double facteur TOTP activable par le propriétaire. **Cloudflare Access non retenu**, sur décision du propriétaire ; aucune règle créée par cette intervention.
- Contact conservé via Gmail/Brevo : `lestudioviral@gmail.com`.

## Tests

Depuis `web/` :

```sh
npm run typecheck
npm run build
# Terminal distinct : fixtures isolées, sans modifier la production
npm run test:visual:serve -- --host 0.0.0.0 --port 5174
# Puis :
node tests/contact/studio-showcase-check.mjs
node tests/contact/studio-ui-check.mjs
node tests/contact/admin-security-check.mjs
```

Les autres suites sont dans `web/tests/`. Certains tests TypeScript nécessitent un exécuteur TS ; le test SQL `tests/cms/database-check.mjs` utilise PGlite. Les fixtures utilisent des données fictives et des fournisseurs simulés ; elles ne remplacent pas la recette des services réellement déployés.
