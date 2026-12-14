# Contact opérationnel et couvertures des articles

## 1. Activation réelle de Turnstile dans Cloudflare

Le formulaire ne doit jamais contourner Turnstile. L’ancien composant navigateur ne lisait que `process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY`, intégrée au bundle lors de la compilation : une variable ajoutée uniquement au Worker pouvait ne pas être transmise au navigateur. La page serveur lit maintenant d’abord la liaison du Worker à l’exécution et passe **uniquement la clé de site publique** au formulaire. La clé secrète ne quitte jamais le serveur.

### À configurer une seule fois

Dans Cloudflare → Turnstile, créer ou ouvrir le widget du site (mode géré). Autoriser le nom d’hôte exact :

`lestudioviral.lestudioviral.workers.dev`

Ajouter aussi le domaine personnalisé si le site en utilise un. Les deux clés doivent appartenir au même widget.

Sur le Worker `lestudioviral` → Settings → Variables and Secrets :

| Nom exact | Type | Contenu |
|---|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Variable texte | La **Site Key / clé de site publique** du widget |
| `TURNSTILE_SECRET_KEY` | Secret | La **Secret Key / clé secrète** du même widget |

**Attention :** renseigner la clé publique dans les variables du Worker exécuté, pas seulement dans celles de compilation de Workers Builds. La lecture à l’exécution fonctionne sans recompiler le JavaScript client ; enregistrer/déployer la configuration selon l’interface Cloudflare. Pour la première installation de ce correctif, déployer le dernier `main`, puis vérifier les variables du Worker actif.

Conserver également les paramètres existants `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, le bucket R2 et les liaisons de limitation de débit. `BREVO_API_KEY` et un expéditeur autorisé dans Brevo sont nécessaires à la notification par e-mail. Aucun secret ne doit être publié dans Git ou partagé dans le chat.

Sans clés Turnstile réelles et valides, aucun correctif de code ne peut rendre la vérification effective. Le formulaire reste volontairement bloqué et propose l’e-mail direct. Un script bloqué/une erreur affiche maintenant un diagnostic et une relance ; l’expiration du jeton bloque de nouveau l’envoi jusqu’à vérification. Le widget utilise un format compact sur les panneaux étroits et un thème sombre.

### Réception et notification

Après vérification Turnstile et validation, la demande est enregistrée dans `contact_messages`. L’absence de clé Brevo ne bloque plus cet enregistrement : le serveur renvoie une réception `202`, garde la demande dans Messages et journalise l’absence de notification. Le bouton admin de renvoi reste disponible après configuration de Brevo. Cela ne prétend jamais qu’un e-mail est arrivé dans Gmail.

Pour confirmer la mise en service réelle : envoyer une demande depuis le site, vérifier sa présence dans l’administration, puis la notification et les journaux Brevo. Aucun envoi réel ni modification du compte Cloudflare n’a été effectué pendant ce correctif.

## 2. Présentation du contact

Le panneau de formulaire dispose de plus de largeur sur ordinateur, avec nom/e-mail et organisation/type de demande alignés. Le libellé facultatif ne décale plus le champ voisin. Titres alignés à gauche, champs plus lisibles, espaces resserrés, focus doré y compris sur le sélecteur, bouton d’envoi sur toute la largeur et conservation des valeurs en cas d’erreur. Mobile : une colonne, texte de saisie 16 px, photo d’introduction plus courte. Logo, en-tête public et image existante sont conservés.

## 3. La couverture choisie dans le CMS, partout

La source de vérité est **`blog_posts.cover_media_id`**, enregistrée par l’éditeur lors de l’import/sélection de la couverture. L’accueil, la page Journal et le détail de l’article utilisent la même résolution.

Avant : l’URL de couverture dépendait entièrement du résultat de la jointure anonyme `media_assets`. Si cette jointure renvoyait `null`, la carte se comportait comme si aucune couverture n’avait été choisie, même avec un `cover_media_id` présent.

Maintenant :

- lecture explicite de `cover_media_id` et relation de couverture identifiée par sa clé étrangère ;
- lorsqu’un identifiant est enregistré, URL commune `/api/blog/{id}/cover` ;
- la route contrôle **avec les permissions anonymes** que l’article est publié et que sa date n’est pas future ;
- seulement après ce contrôle, elle lit les métadonnées du média exact lié à cet article et son objet R2 ; la clé de service reste serveur ;
- aucun accès arbitraire à la médiathèque, aux brouillons ou aux articles archivés/futurs ;
- JPEG/PNG/WebP/AVIF autorisés, type MIME fixé, `nosniff`, revalidation à chaque réutilisation pour refléter le changement de couverture ou le retrait de publication ;
- aucun visuel LSV de remplacement lorsque la couverture est bien enregistrée. Le visuel sans couverture ne concerne que les articles n’en ayant pas.

Pour un ancien article dont l’association n’aurait jamais été enregistrée : ouvrir l’article dans l’administration, choisir son image dans **Couverture de l’article**, enregistrer puis recharger l’accueil et le journal. Une image simplement importée dans la médiathèque, ou insérée dans le corps de texte, n’est pas automatiquement une couverture. Aucune donnée existante n’a été modifiée à distance.

Aucune nouvelle migration SQL requise : les migrations CMS existantes fournissent déjà la colonne et les politiques. L’examen de l’article réellement déployé n’a pas été possible depuis l’environnement de travail (HTTP 403) ; sa couverture stockée et les secrets du compte ne sont donc pas certifiés ici.

## 4. Vérifications et limites

Preuves : `docs/validation-contact-covers/`.

- TypeScript et compilation de production : PASS.
- 11 groupes contact/notification simulés, dont stockage sans Brevo, refus sans secret anti-spam et récupération après panne : PASS.
- 6 interactions de formulaire (saisie conservée, erreur, nouvelle tentative, jeton renouvelé, réception, e-mail direct) : PASS.
- 6 formats de formulaire 320–1376 px, alignements et focus, clé passée par propriété sans variable compilée, échec du script, relance et expiration : PASS.
- Test sur le **vrai bundle de production compilé sans clé publique** : ajout après compilation d’une liaison texte fictive uniquement à la configuration générée locale du Worker, puis aperçu. La clé parvient au navigateur, la vérification simulée active l’envoi. Configuration temporaire ensuite retirée/restaurée. Ce test n’a contacté aucun compte Cloudflare réel.
- Chaîne des couvertures : mêmes URL sur accueil/journal/détail, y compris avec jointure média nulle ; contrôle anonyme préalable ; stockage inaccessible pour contenu masqué, média absent et chemins/types invalides : PASS (REST/R2 simulés).
- PostgreSQL/PGlite : migrations, enregistrement atomique et conservation de l’ID de couverture ; média exclusivement lié à un article privé en brouillon, public après publication, privé après archivage : PASS.
- Régressions : 48 cas du journal d’accueil, 15 vues de détail + 5 contrôles d’animations, 28 vues publiques + navigation/authentification, 34 vues admin + 6 interactions : PASS.

Les images de validation du formulaire utilisent un widget simulé, explicitement marqué « test isolé ». Aucun vrai message, aucune couverture métier et aucun secret de production ne sont présents dans ces preuves. Les avertissements non bloquants connus du bundler/classification des routes restent distincts de ces corrections. Le réglage Cloudflare Issues ajouté précédemment est conservé.

### Rejouer les tests (depuis `web`, Node ≥ 22.23)

```sh
npm run typecheck
npm run build
npx tsx tests/contact/contact-check.ts
npx tsx tests/contact/cover-check.ts
# Banc de test dans un autre terminal : npm run test:visual:serve
node tests/contact/form-check.mjs
node tests/contact/contact-design-check.mjs
node tests/contact/home-journal-check.mjs
node tests/contact/experience-check.mjs
node tests/cms/admin-suite-check.mjs
# Installer @electric-sql/pglite séparément ou définir PGLITE_MODULE :
node tests/cms/database-check.mjs
# Aperçu compilé dans un autre terminal : npm run start -- --host 0.0.0.0 --port 5173
SCREENSHOTS=0 node tests/cms/public-suite-check.mjs
```
