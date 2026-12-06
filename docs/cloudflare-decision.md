# Le Studio Viral — Décision technique Cloudflare

**Date de vérification documentaire :** 5 décembre 2026  
**Statut :** vinext retenu provisoirement pour le prototype Sprint 1; compatibilité applicative non validée.

## État de la recherche

La documentation Cloudflare consultée indique que **vinext est maintenant la voie recommandée par défaut** pour déployer Next.js sur Workers. Elle couvre App Router, RSC, SSR, Server Actions, handlers et génération statique; l'optimisation d'image y est partielle. Cloudflare précise toutefois que vinext est en bêta et demande une vérification de compatibilité avant une adoption de production. [Guide Cloudflare Next.js](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)

L'adaptateur **OpenNext pour Cloudflare Workers** demeure documenté et prend en charge la majorité des fonctionnalités Next.js, dont App Router, SSR, ISR, RSC, actions serveur et middleware, avec quelques écarts déclarés. Cloudflare le positionne comme voie de maintenance/migration et non comme choix par défaut pour une nouvelle application. [Guide OpenNext Cloudflare](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) [Documentation OpenNext Cloudflare](https://opennext.js.org/cloudflare)

Cloudflare Workers fournit un sous-ensemble de Node.js et des shims; la compatibilité réelle dépend des API consommées et du compatibility date. Il faut tester les dépendances serveur plutôt que supposer la compatibilité intégrale de Node. [Compatibilité Node.js Workers](https://developers.cloudflare.com/workers/runtime-apis/nodejs/)

## Décision proposée

Ne pas figer l'adaptateur aujourd'hui. Au Sprint 1, créer un squelette minimal avec la version stable Next.js retenue et le comparer sur un même jeu de routes : page FR/EN, rendu dynamique, route handler, session serveur Supabase, lecture PostgreSQL et URL signée R2. Exécuter typecheck/build, preview local via Wrangler et déploiement de préproduction si les comptes sont disponibles.

1. Évaluer d'abord vinext, car c'est la recommandation Cloudflare actuelle.
2. Consigner les incompatibilités et comparer avec OpenNext uniquement si un besoin requis échoue.
3. Choisir l'adaptateur selon résultats, stabilité des fonctionnalités nécessaires, maintenance et taille Worker; ne pas choisir sur la seule promesse de compatibilité.
4. Épingler versions et compatibility date au moment du prototype, et consigner leur date de revue.

## Résultats du prototype Sprint 1

Le prototype du Sprint 1 a été généré avec C3 2.75.4 et `create-vinext-app` 1.1.0, dans `web/`. Le gestionnaire a installé 210 paquets et produit un lockfile. Le scaffold génère un App Router, une page et un handler API; le contenu de démonstration a été remplacé par une page de contrôle LSV et `GET /api/health`.

Le build `npm run build` a été tenté avec Node.js 22.14.0 puis arrêté par `@cloudflare/vite-plugin`: la configuration Cloudflare exige Node.js 22.18.0 ou supérieur. Le paquet `cf` verrouillé à 1.0.0-rc.7 déclare Node.js `^22.23.0 || ^24.22.0 || ^26.12.0`. L'installation npm s'est terminée mais a signalé que les scripts d'installation de `workerd` n'étaient pas approuvés. Le endpoint, l'aperçu dans le runtime Workers, le build et le déploiement ne sont donc **pas validés**. Aucun secret ni accès Cloudflare, Supabase ou R2 n'est présent; aucun déploiement n'a été fait.

Avant la suite, utiliser Node.js 22.23.0 ou supérieur et relancer `npm ci`, puis build et preview. Tester ensuite les besoins réels (App Router/handler API et rendu Workers); intégrer Supabase/R2 seulement après disponibilité des environnements et secrets. OpenNext reste une solution de repli si le prototype vinext échoue sur une fonction requise.

## Risques et mesures

| Risque | Mesure |
|---|---|
| Vinext en bêta ou API Next.js non couverte | Prototype comparatif, versions épinglées, repli OpenNext; aucun déploiement de production avant vérification. |
| Écart entre exécution Workers et dépendance Node | Audit des imports serveur, essai Wrangler, remplacer/découpler les dépendances incompatibles. |
| Cache de données privées ou contenu non publié | Règles cache publiques explicites; réponses admin/auth non partageables; tests d'isolation. |
| Clés Supabase/R2 exposées | Client serveur distinct, secrets de déploiement, RLS restrictive, revue du bundle. |
| Upload malveillant ou objet orphelin | URL signée courte, validation serveur, liste blanche MIME/taille, nettoyage et journalisation. |
| Sauvegardes non restaurables | Exercices de restauration et responsabilités définies avant mise en production. |

