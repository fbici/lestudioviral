# Reprise VS Code — refonte du Studio Viral

## 1. Importer les commits sans écraser votre travail

Le push depuis Arena a échoué faute d’identifiants GitHub. Branche de livraison : **`refonte/front-noir-or`**. Premier commit : `2b20b7b`. Code de la seconde passe : `c9452bf`. Le dernier commit de la branche ajoute la documentation et les preuves de validation.

Le fichier `lestudioviral-refonte.bundle` contient la branche complète et son historique. Placez-le hors de votre dépôt ou utilisez son chemin absolu.

Dans le terminal de votre dépôt existant :

```bash
# Vérifier et sauvegarder vos changements locaux avant toute fusion.
git status
git bundle verify /chemin/lestudioviral-refonte.bundle

# Importer dans une branche distincte : ne remplace pas votre branche courante.
git fetch /chemin/lestudioviral-refonte.bundle refs/heads/refonte/front-noir-or:refs/heads/arena/refonte-noir-or

git log --oneline --decorate -5 arena/refonte-noir-or
git diff --stat HEAD...arena/refonte-noir-or

# Une fois votre travail local sauvegardé :
git switch -c integration/refonte-noir-or
git merge arena/refonte-noir-or
# Résoudre et tester les éventuels conflits avant publication.
git push -u origin integration/refonte-noir-or
```

Ne lancez ni `reset --hard` ni un push forcé. Si vous avez déjà une branche `arena/refonte-noir-or`, utilisez un autre nom pour l’import. Si vous souhaitez seulement inspecter la livraison sans fusionner : `git switch arena/refonte-noir-or` après sauvegarde de votre travail.

Pour démarrer un dépôt séparé :

```bash
git clone -b refonte/front-noir-or /chemin/lestudioviral-refonte.bundle lestudioviral-refonte
cd lestudioviral-refonte
git remote set-url origin https://github.com/fbici/lestudioviral.git
```

Le ZIP source est une alternative sans historique ; il ne remplace pas le bundle pour récupérer les commits. Le patch couvre les deux passes depuis le commit de base `e4ef7d2` et ne doit pas être appliqué par-dessus une fusion du bundle.

## 2. Installer et contrôler le front

Exiger Node **22.23.0 minimum**, selon `web/package.json`.

```bash
cd web
npm ci
npm run typecheck
npm run build
npm run start -- --host 0.0.0.0 --port 5173
```

Le projet utilise **Vinext / Vite**, pas `next dev`. Dans le sandbox Arena seulement, `.config` est un fichier : utiliser le contournement `XDG_CONFIG_HOME=/home/user/.arena/cloudflare-config` avant les commandes Cloudflare / build / preview. Ne transposez pas ce chemin tel quel sur votre poste.

Tests navigateur (installer Chromium si nécessaire avec `npx playwright install chromium`) :

```bash
# Terminal séparé, pour les interfaces isolées :
npm run test:visual:serve

# Exécuter de préférence séquentiellement.
npm run test:visual:admin
npm run test:visual:second
# Nécessite aussi le preview réel sur 5173 :
npm run test:visual:public
```

Les fixtures de `tests/visual/` ne sont **pas des routes de production**. Elles ne désactivent ni le layout protégé ni les API privées. Ne pas intégrer de mode démonstration dans l’authentification pour faciliter la recette.

## 3. Blocage préexistant à corriger dans l’API workspace

Fichier : `web/app/api/admin/workspace/route.ts`, fonction GET.

Actuellement, le chemin REST est construit avec le nom de ressource :

```ts
const path = `${resource}?select=...`;
```

Or les migrations définissent :

| Ressource UI | Table réelle |
|---|---|
| `settings` | `site_settings` |
| `audit` | `audit_logs` |
| `users` | `admin_users` |
| `categories`, `pages`, `testimonials`, `redirects` | même nom que la ressource |

Ajouter une correspondance explicite avant `adminFetch`, tout en conservant la liste blanche des ressources, les sélections, la limite, l’ordre et les contrôles d’autorisation. **Ce correctif n’a pas été appliqué dans le lot front.** Les POST / PATCH settings utilisent déjà `site_settings`.

Le nouvel écran audit consomme :

```ts
{
  items: [{
    id, action, entity_type, entity_id, metadata, created_at,
    admin: { display_name } // ou null
    // ip_address et admin.email sont facultatifs, pas fournis actuellement
  }]
}
```

La migration actuelle ne définit **pas** de colonne IP. Ne pas simplement ajouter `ip_address` à la sélection sans migration et politique de collecte appropriées. L’interface indique « Non renseignée » si absent. Même principe pour e-mails, photos et rôles : ne pas les inventer ni exposer de données Auth sans autorisation.

Limite actuelle : 200 entrées pour workspace. Recherche, filtres, pagination et CSV côté client concernent ce lot uniquement. Pour un journal complet, ajouter pagination et filtres serveur avec contrat explicite ; ne pas annoncer un total global fictif.

## 4. Identité de marque

Clé : **`brand.identity`** dans `site_settings`. Contrat conservé :

```json
{
  "key": "brand.identity",
  "isPublic": true,
  "value": {
    "name": "Le Studio Viral",
    "slogan": "L’innovation prend vie.",
    "logoUrl": "/brand/lsv-crest.jpg",
    "faviconUrl": "/favicon.ico",
    "showLogo": true,
    "watermark": false,
    "hideName": false
  }
}
```

Sauvegarde : `POST /api/admin/workspace?resource=settings` (upsert déjà présent). Lecture privée : GET workspace settings. Lecture publique : `features/brand/repository.ts` → `site_settings`, filtre `setting_key=brand.identity` et `is_public=true`. Vérifier RLS / accès anonyme **limité aux paramètres publics**. N’y stocker aucun secret. Tester après rechargement le header, le footer, le favicon et le filigrane. Sans données ou si la requête échoue, le front revient aux valeurs d’origine.

Import de logo / favicon / images d’article : `POST /api/admin/media`, FormData `file` et `altFr`, réponse attendue `{ id, key }`. Le chemin public est reconstruit en `/api/media/<segments-de-key-encodés>`. Vérifier le binding R2 `MEDIA`, l’index `media_assets`, les MIME et le fait que la lecture publique reste limitée aux assets indexés. Les imports de marque sont limités à 5 Mo et ceux d’article à 10 Mo côté interface, l’API conservant sa propre validation.

## 5. Édition et suppression des médias : capacités futures

L’API actuelle expose GET / POST, pas PATCH / DELETE. L’interface désactive donc ces commandes par défaut. Si elles sont implémentées, le GET peut déclarer :

```json
{
  "items": [],
  "capabilities": { "update": true, "delete": true }
}
```

Seulement après implémentation et tests des contrôles de session, origine, droits, audit et intégrité référentielle :

- `PATCH /api/admin/media` : JSON `{ id, altText: { fr, en, ... } }` ; 2xx uniquement une fois les métadonnées enregistrées.
- `DELETE /api/admin/media?id=<uuid>` : refuser les fichiers utilisés ou gérer explicitement leurs références ; ne pas supprimer R2 avant d’avoir garanti la cohérence. Confirmation demandée dans le front.
- Toute erreur non-2xx doit renvoyer un JSON avec `error`. Aucune suppression n’est faite localement sur un échec.

Ne pas ajouter artificiellement `capabilities: true` pour activer les boutons avant que les opérations soient réellement disponibles.

## 6. Catalogue et articles

- Les formulaires catalogue envoient désormais `storeKey`, `coverImageUrl`, `purchaseUrl`, type produit, disponibilité, prix, devise et état à la une. Vérifier qu’une édition ne remet pas ces champs à leurs valeurs par défaut.
- GET catalogue reste plafonné à 100 lignes et ne filtre pas réellement par l’`id` fourni. Le formulaire retrouve la fiche dans le lot reçu : ajouter une lecture unitaire autorisée pour les fiches hors de ce lot.
- L’API PATCH catalogue actuelle n’édite que brouillon / publié et privé / public, et réécrit `published_at` lors d’une sauvegarde publiée. Les statuts supplémentaires du schéma (programmé, archivé, non répertorié), la programmation et la conservation des dates nécessitent une évolution API / formulaire concertée.
- Les catégories blog, tags et couverture d’article dédiés ne disposent pas d’un contrat complet d’édition dans ces endpoints. L’éditeur insère les images **dans le corps**, pas dans un faux champ de couverture non enregistré.
- Le rendu Markdown public et l’aperçu partagent `components/markdown-content.tsx`. Ne pas remplacer par `dangerouslySetInnerHTML` sans stratégie de sanitisation testée. Les anciens corps texte et titres simples restent lisibles.
- Pour les fiches publiques, publier de vraies traductions et associations ; les composants masquent les sections absentes. Les données de test ne doivent jamais être injectées dans Supabase comme contenu réel par une migration.

## 7. Configuration réelle à reprendre

Consulter aussi `external-setup.md`, `premiere-configuration.md`, `catalog-setup.md` et la configuration Worker existante.

- Configurer URL et clé publique Supabase, clé de service uniquement côté serveur, utilisateur Auth et profil `admin_users` actif.
- Configurer Turnstile : clé publique, secret serveur, domaines autorisés et vérification côté API contact.
- Vérifier les secrets Worker `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, les bindings R2 / Images / rate limits et les URLs de session.
- Tester sans contourner les protections : connexion valide / invalide, compte inactif, expiration et déconnexion ; refus cross-origin et appels non authentifiés ; CRUD et retour d’erreur ; upload et lecture autorisée ; envoi de contact réel et refus d’un token Turnstile invalide.
- Recetter les données légales et les éventuelles dates d’histoire avec l’éditeur du site ; aucune information officielle n’a été inventée pour reproduire les maquettes.

Aucune clé réelle, migration exécutée, création de compte ou mise en production n’est incluse dans cette livraison.
