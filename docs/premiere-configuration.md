# Première configuration — checklist pas à pas

À faire dans cet ordre. Garde les clés privées dans un gestionnaire de mots de passe; ne les envoie pas dans une conversation et ne les ajoute jamais au dépôt Git.

## 1. Créer le projet Supabase

1. Dans Supabase, crée un projet et note le mot de passe de base de données dans ton gestionnaire de mots de passe.
2. Ouvre **Project Settings → API** (ou **Connect**) et copie l'URL du projet et la clé publique `anon`.
3. Dans la même page, récupère la clé serveur `service_role`. Elle contourne les règles RLS : elle reste strictement privée.

## 2. Créer les tables

1. Dans Supabase, ouvre **SQL Editor → New query**.
2. Ouvre localement chaque fichier ci-dessous depuis `web/supabase/migrations/`, copie tout son contenu dans une requête SQL et exécute-les une par une, dans cet ordre :
   - `202612060001_catalog.sql`
   - `202612060002_offers_products.sql`
   - `202612060003_media.sql`
   - `202612060004_editorial_contact.sql`
3. Vérifie qu'aucune requête n'affiche d'erreur. Les quatre migrations sont nécessaires : ne les inverse pas.
4. Les fichiers `web/supabase/seed/catalog-drafts.sql` et `service-drafts.sql` sont facultatifs. Ils ajoutent des brouillons privés à partir des noms de contenus déjà fournis. Ils ne publient rien.

## 3. Créer ton compte administrateur

1. Dans Supabase, ouvre **Authentication → Users → Add user**.
2. Crée ton adresse et ton mot de passe admin. Confirme l'utilisateur si Supabase le demande.
3. Dans **SQL Editor**, exécute la requête suivante en remplaçant l'adresse et le nom :

```sql
insert into public.admin_users (auth_user_id, display_name, is_active)
select id, 'Ton nom', true
from auth.users
where email = 'ton-adresse@example.com'
on conflict (auth_user_id) do update
set display_name = excluded.display_name,
    is_active = true;
```

4. Si la requête n'ajoute aucune ligne, vérifie l'adresse utilisée dans Authentication → Users.

## 4. Configurer le site en local

Dans PowerShell :

```powershell
cd C:\Users\HP\Documents\projets\lsv\web
Copy-Item .env.example .env.local
```

Ouvre `web/.env.local` et renseigne :

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://TON-PROJET.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=TA_CLE_ANON_PUBLIQUE
NEXT_PUBLIC_TURNSTILE_SITE_KEY=TA_CLE_SITE_TURNSTILE
TURNSTILE_SECRET_KEY=TON_SECRET_TURNSTILE
SUPABASE_SERVICE_ROLE_KEY=TA_CLE_SERVICE_ROLE_PRIVEE
```

La clé publique `anon` est prévue pour le navigateur; les deux clés `TURNSTILE_SECRET_KEY` et `SUPABASE_SERVICE_ROLE_KEY` sont privées. `web/.env.local` est ignoré par Git. Ne mets jamais une clé privée dans une variable `NEXT_PUBLIC_*`.

## 5. Activer la vérification anti-spam

1. Dans Cloudflare, ouvre **Turnstile** et crée un widget de test pour `localhost`.
2. Mets la **site key** dans `NEXT_PUBLIC_TURNSTILE_SITE_KEY` et la **secret key** dans `TURNSTILE_SECRET_KEY`.
3. Avant la mise en ligne, crée un widget distinct limité au domaine réel et remplace les deux valeurs par ses clés de production. Les clés de test ne servent qu'au développement. [Guide officiel Turnstile](https://developers.cloudflare.com/turnstile/get-started/).

## 6. Démarrer et vérifier le site localement

1. Ferme l'ancien serveur Vite et tout terminal qui utilise les dépendances du projet.
2. Dans `web/`, exécute `npm ci`. Si Windows signale encore `EPERM` sur `lightningcss`, redémarre l'IDE/terminal qui tient le fichier ouvert puis relance la commande.
3. Lance `npm run dev`.
4. Ouvre ces routes : `/`, `/projets`, `/blog`, `/contact`, `/admin/login`.
5. Connecte-toi sur `/admin/login`; crée un contenu brouillon puis vérifie qu'il apparaît dans le tableau admin, mais pas encore sur le site public.
6. Envoie un message de test via `/contact`; il doit apparaître dans `/admin/messages`.

Sans contenus publiés, les listes publiques peuvent rester vides : c'est attendu. Ne publie que des textes, visuels et informations réels que tu as vérifiés.

## 7. Préparer Cloudflare (après les vérifications locales)

1. Dans Cloudflare **R2**, crée un bucket privé nommé exactement `lsv-media`. Le binding `MEDIA` est déclaré dans `web/cloudflare.config.ts`; ne rends pas le bucket public.
2. Dans **Workers & Pages**, crée ou sélectionne le Worker `web` et configure les secrets runtime `SUPABASE_SERVICE_ROLE_KEY` et `TURNSTILE_SECRET_KEY`.
3. Configure également les variables publiques Supabase et Turnstile (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`) dans l'environnement de build si le build est lancé depuis Cloudflare. Si le build part de ton ordinateur, elles doivent déjà être dans `.env.local` avant `npm run build` / `npm run deploy`.
4. Vérifie que le bucket R2 et les bindings de limitation sont associés, puis lance `npm run build`. Ne lance `npm run deploy` qu'après avoir vérifié ces valeurs et le domaine cible.

Les bindings `MEDIA`, `CONTACT_LIMIT` et `ADMIN_LOGIN_LIMIT` sont déclarés dans la configuration du projet. Voir les [instructions Cloudflare R2 pour Workers](https://developers.cloudflare.com/r2/get-started/workers-api/) et [les secrets Workers](https://developers.cloudflare.com/workers/configuration/secrets/).

## 8. Avant l'ouverture publique

- Compléter les mentions légales et la politique de confidentialité avec tes vraies informations; les pages actuelles signalent explicitement les champs manquants.
- Tester les formulaires, la connexion, les droits admin et les médias avec les vrais services configurés.
- Vérifier le domaine, les textes, les traductions et les droits sur chaque image/document avant publication.

L'envoi automatique d'un email après réception d'un message n'est pas configuré. Les demandes sont enregistrées dans Supabase et visibles dans l'espace admin.
