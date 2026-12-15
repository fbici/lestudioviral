# Turnstile : intégration du widget existant

Parcours demandé : https://developers.cloudflare.com/turnstile/spin/prompt.md (section « Existing-widget flow »).

## Choix et portée

Le widget existe déjà. Aucun widget n’a été créé, remplacé ou modifié. Le propriétaire a choisi la configuration manuelle du secret via le tableau de bord ; aucune installation de Wrangler, récupération de secret ou écriture distante n’a été effectuée. Aucun accès Cloudflare authentifié n’est disponible dans cette session.

### Raccordement effectué dans le projet

- Clé publique fournie : **`0x4AAAAAAGjR4mv52EgcX_gx`**.
- Déclarée comme variable texte `NEXT_PUBLIC_TURNSTILE_SITE_KEY` dans `web/cloudflare.config.ts`. Cette valeur publique peut être versionnée. Le prochain déploiement du projet transmet cette valeur au Worker.
- Worker existant : **`lestudioviral`**, sans environnement nommé dans le fichier de configuration du projet. Vérifier l’environnement réellement ciblé dans le tableau de bord.
- Destination du secret conservée : **`TURNSTILE_SECRET_KEY`**, liaison secrète existante. Ne pas créer `TURNSTILE_SECRET` à la place : le projet utilise `TURNSTILE_SECRET_KEY`.
- Surfaces : `/contact` et `/en/contact`, composant partagé ; action **`contact`** → **`POST /api/contact`**.
- Page serveur : lit la clé publique du Worker et la transmet au composant client. Le secret n’est jamais transmis au navigateur.
- Navigateur : widget explicite, jeton requis, anti-double-clic, expiration et remise à zéro du widget après chaque tentative. Les champs sont conservés après refus.
- Serveur : appel direct à Siteverify, succès strict, statut HTTP réussi obligatoire pour accepter, **action exactement `contact` (action absente également refusée)** et nom d’hôte identique à celui de la requête du déploiement. Aucun ajout de localhost à une liste de production. Les refus structurés HTTP 400 sont lus pour ne pas masquer une erreur de secret comme une panne.
- La persistance, la notification, les protections d’origine et de débit, le design et les autres pages sont inchangés.

## Configuration manuelle restante

1. Dans Cloudflare → Turnstile, ouvrir le widget dont la **Site Key** vaut exactement `0x4AAAAAAGjR4mv52EgcX_gx`.
2. Vérifier que ses domaines autorisés comprennent **`lestudioviral.lestudioviral.workers.dev`**, sans protocole, chemin ou port. Ajouter un domaine personnalisé seulement s’il est réellement utilisé. Les métadonnées du widget et ses domaines n’ont pas été vérifiés à distance ici ; ne pas modifier le niveau de pré-clearance.
3. Dans Workers & Pages → **`lestudioviral`** → Settings → Variables and Secrets, sur l’environnement réellement déployé, ajouter ou remplacer le **secret** `TURNSTILE_SECRET_KEY` avec la **Secret Key de ce même widget**. Pas le token API Cloudflare, pas la Site Key ; pas de guillemets. Ne pas envoyer cette valeur par chat, la mettre dans Git, un argument de commande ou un journal.
4. Déployer le dernier commit. La clé publique est désormais déclarée par le projet ; elle n’a plus besoin d’être devinée ou fournie seulement à la compilation. Vérifier après déploiement la variable publique dans l’environnement actif et recharger complètement le formulaire.
5. Effectuer la validation de destination ci-dessous.

Si le site renvoie encore `captcha_configuration`, consulter le nouvel événement `Contact captcha rejected` de la tentative : les codes `invalid-input-secret` / `missing-input-secret` désignent le secret refusé par Siteverify. Ne pas mélanger les journaux d’anciennes versions avec ceux du déploiement testé.

## Validation

### Effectuée localement

- Typecheck et compilation : réussis.
- 11 contrôles du traitement contact existant : réussis (fournisseurs simulés).
- 5 groupes de sécurité/classification Turnstile : réussis ; notamment action absente/vide/incorrecte, domaine incorrect, refus HTTP 400, expiration/rejeu simulés, panne/non-JSON, aucun contournement ni secret dans les logs.
- 6 contrôles dans workerd, avec la même date de compatibilité et le même flag `nodejs_compat` que le Worker : réussis. Fournisseur simulé pour ce passage.
- `/contact` et `/en/contact` sur le Worker compilé : la clé publique exacte, l’action `contact` et la langue attendue atteignent le widget. Sans jeton, l’envoi reste bloqué. Le script public est intercepté uniquement pour observer ces options ; aucun vrai jeton n’est produit.

Rapport : `docs/validation-i18n-services/existing-widget.json`.

```sh
cd web
npm run typecheck
npm run build
npx tsx tests/contact/contact-check.ts
npx tsx tests/contact/turnstile-check.ts
node tests/contact/turnstile-runtime-check.mjs
# Avec l’aperçu compilé sur 5175 :
node tests/contact/existing-widget-check.mjs
```

### À effectuer sur le déploiement réel

**Validation de destination en attente.** La présence d’une variable secrète n’atteste ni de sa valeur ni de son appariement au widget.

Après configuration manuelle et déploiement :

1. Depuis le formulaire du site réel, obtenir une nouvelle vérification Turnstile et envoyer un message de test. Contrôler une réponse d’enregistrement réussie (201 ou 202 selon le fournisseur de notification) et sa présence dans le CMS. Cela ne prouve pas la livraison d’un e-mail.
2. Pour vérifier le caractère à usage unique, dans les outils réseau du navigateur, renvoyer **une fois** la même requête POST, sans changer son corps ni son jeton. Elle doit être refusée (`captcha_expired` / `timeout-or-duplicate`) et ne pas créer une seconde entrée.
3. Ne pas exporter ou partager le corps de cette requête : il contient un jeton et les champs du message. Après ce test, le prochain envoi normal doit utiliser une nouvelle vérification.

Aucun succès de bout en bout ni rejet de rejeu réel sur la destination de production n’est revendiqué tant que ces étapes ne sont pas réalisées avec le secret correspondant au widget.

## Conflit de déploiement Observability

Le journal de déploiement fourni montre une compilation réussie, suivie d’un refus d’upload : la configuration distante contient `observability.logs.enabled: true`, alors que le projet ajoutait `issues.enabled: true` et désactivait implicitement les logs.

`web/cloudflare.config.ts` déclare maintenant exactement `observability: { logs: { enabled: true } }`, sans ajouter Issues. Le fichier généré `.cloudflare/output/v1/workers/default/worker.config.json` a été vérifié après typecheck/build. Le test `node tests/contact/deploy-config-check.mjs` protège ce réglage. Aucun `--force`, changement de secret ou déploiement distant n’a été exécuté.

Relancer le déploiement depuis le dernier commit. Ce correctif traite le conflit montré par le journal, pas la validation de la paire de clés Turnstile : celle-ci nécessite toujours le test du formulaire déployé. Les avertissements sourcemaps/CSS et npm audit présents dans ce journal ne sont pas la cause de l’arrêt d’upload ; les vulnérabilités nécessitent une analyse distincte, pas `npm audit fix --force` sans revue.
