# Le Studio Viral — application web

Application Next.js App Router déployée sur Cloudflare Workers au moyen de vinext.

## Environnement requis

- Node.js `>=22.23.0` (le CLI Cloudflare actuellement verrouillé le requiert)
- npm `11.17.0`

Les versions des paquets sont verrouillées dans `package-lock.json`. Utiliser `npm ci` pour installer l'environnement reproductible.

## Commandes

```powershell
npm ci
npm run dev
npm run build
npm run start
```

`npm run deploy` est prévu pour un environnement Cloudflare configuré. Ne pas le lancer avant d'avoir défini les secrets et vérifié l'aperçu Worker.

## Prototype Sprint 1

La route d'accueil est une page de contrôle du socle technique; ce n'est pas encore le site public final. `GET /api/health` vérifie le routage d'un endpoint App Router. Aucune connexion Supabase, R2, authentification, ni donnée éditoriale n'est branchée à cette étape.

