# Application web du Studio Viral

React 19 / TypeScript / Vinext, hébergé sur Cloudflare Workers.

Voir le [README principal](../README.md), les [règles d’architecture](../docs/ARCHITECTURE.md) et le [guide d’exploitation](../docs/EXPLOITATION.md).

Node.js `>=22.23.0`, npm `11.17.0`. Depuis ce dossier :

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm start -- --host 0.0.0.0 --port 5173
```

`npm run deploy` est réservé à un environnement Cloudflare configuré, après vérification des migrations, secrets, compte et domaine. Aucun secret ne doit être ajouté au dépôt.
