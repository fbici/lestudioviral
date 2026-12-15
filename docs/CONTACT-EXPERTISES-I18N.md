# Contact, illustrations des expertises et site bilingue

## Modifications

- FR et EN utilisent désormais les mêmes composants et la même composition de page, y compris l’accueil, son mécanisme animé, le logo, les sections et le portrait existants.
- Routes anglaises : `/en`, `/en/expertise`, `/en/projects`, `/en/about`, `/en/studio`, `/en/shop`, `/en/products`, `/en/blog`, `/en/contact`, `/en/legal`, `/en/privacy`.
- Le sélecteur de langue garde la page correspondante et les paramètres de recherche. Pour un contenu éditorial, le slug traduit est recherché par identifiant ; sans traduction publiée accessible, retour à l’index correspondant. Aucun contenu français du CMS n’est utilisé comme traduction anglaise automatique. Les textes éditoriaux doivent être saisis/publiés en anglais dans le CMS.
- Illustration optionnelle des expertises : import direct ou médiathèque, aperçu, retrait explicite, conservation des traductions FR/EN et de l’image lorsque le champ est omis. Image publique seulement lorsqu’elle est liée à une expertise publiée (ou déjà rendue publique par un autre contenu).
- Le contact conserve la validation Turnstile serveur, la protection d’origine et la limitation de débit. Les refus sont classés ; les champs sont conservés et un jeton neuf est demandé après tentative. Une erreur de secret serveur reste affichée même si le widget redevient vert.

## Déploiement nécessaire

1. Appliquer **après les migrations existantes**, dans Supabase, `web/supabase/migrations/202612130002_service_illustrations.sql`. Elle ajoute une clé de média optionnelle, la politique de lecture publique et remplace `cms_save_service`. Aucun contenu existant n’est remplacé. Sauvegarder comme pour toute migration de production. Si nécessaire, rafraîchir le cache de schéma PostgREST après application.
2. Déployer le code sur Cloudflare. Sans la migration, le catalogue reste lisible via un select ancien et le CMS affiche l’étape manquante au lieu de proposer un import non enregistrable.
3. Vérifier sur **le Worker et l’environnement réellement déployés** :
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` : clé publique du widget ;
   - `TURNSTILE_SECRET_KEY` : secret du **même widget**, pas le token API Cloudflare, pas la clé publique ;
   - domaine réellement utilisé autorisé dans le widget Turnstile (domaines racine, www et domaine de prévisualisation selon besoin) ;
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` ;
   - `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` et éventuellement `BREVO_SENDER_NAME`. L’expéditeur doit être accepté par Brevo. Le destinataire des notifications reste `lestudioviral@gmail.com`.
4. Recharger le formulaire après déploiement, envoyer un message de test, puis vérifier sa présence dans le CMS et les événements transactionnels Brevo. Une réponse 202 signifie que le message est enregistré, pas qu’un e-mail a été livré.

## Diagnostic Turnstile sans exposer les secrets

Le succès du widget est une vérification navigateur, **pas la preuve que le secret serveur correspond**. La capture d’écran seule ne permet pas de déterminer la cause exacte de l’incident de production.

Consulter les logs du Worker pour `Contact captcha rejected` après une tentative :

| Journal / réponse | Signification / action |
| --- | --- |
| `reason: siteverify`, `invalid-input-secret` ou `missing-input-secret` ; `captcha_configuration` (503) | Secret serveur manquant/invalide. Vérifier la paire de clés et l’environnement, redéployer puis recharger. Les espaces autour d’un secret collé sont retirés. |
| `timeout-or-duplicate` ; `captcha_expired` (400) | Jeton expiré ou déjà utilisé. Nouvelle vérification ; la saisie reste intacte. |
| `invalid-input-response` ; `captcha_invalid` (400) | Réponse refusée ; nouveau jeton requis. Un mauvais appariement de clés peut aussi produire un refus de réponse ; ce code seul ne prouve pas sa cause. |
| `hostname_mismatch` ; `captcha_hostname` (400) | Le domaine validé ne correspond pas à la requête. Vérifier URL, domaine autorisé et déploiement. |
| `action_mismatch` ; `captcha_invalid` (400) | Mauvaise action ; le formulaire actuel émet `contact`. |
| `provider_unavailable` ou `internal-error` ; `captcha_unavailable` (503) | Indisponibilité du fournisseur/réseau ; réessayer. |

Ces journaux contiennent seulement des codes opérationnels et, pour le domaine, les noms d’hôte. Aucun secret, jeton, adresse IP ou contenu du message n’y est journalisé. Ne pas partager les clés ou une capture des variables secrètes. Les autres prérequis serveur manquants peuvent toujours entraîner une indisponibilité générique avant Siteverify.

## Validation locale

Exécuter depuis `web`, avec Node >= 22.23 :

```sh
npm run typecheck
npm run build
npx tsx tests/contact/contact-check.ts
npx tsx tests/contact/turnstile-check.ts
npx tsx tests/contact/service-locale-check.ts
# Fournir PGLITE_MODULE si PGlite n’est pas installé localement :
node tests/cms/database-check.mjs
# Aperçu compilé sur 5173 :
node tests/contact/language-check.mjs
node tests/visual/public-check.mjs
# Harnais isolé sur 5174 (npm run test:visual:serve) :
node tests/contact/form-check.mjs
node tests/contact/captcha-recovery-check.mjs
node tests/contact/illustrations-check.mjs
node tests/visual/admin-check.mjs
```

Résultats : compilation/types réussis ; 11 contrôles contact, 4 groupes Turnstile, 3 groupes langue/services, 12 groupes PostgreSQL isolé ; 44 vues bilingues, 28 vues publiques de non-régression, 28 vues admin, 16 vues d’expertises illustrées, import/retrait CMS et récupération du formulaire. Rapports spécifiques dans `docs/validation-i18n-services/`, base isolée dans `docs/validation-cms/database-check.json`.

**Limites** : les tests de fournisseur et d’API sont simulés ; les tests SQL utilisent une base isolée. La migration n’a pas été appliquée en production, aucun déploiement ni envoi réel Brevo n’a été effectué pendant cette intervention. La cause réelle du refus de production reste à confirmer dans les journaux avec les clés réelles. L’aperçu sans secrets ne permet pas un envoi réel ni l’affichage des contenus privés du CMS.


## Correctif : réponses HTTP d’erreur Siteverify

Un test direct, dans workerd avec des valeurs volontairement invalides et non sensibles, a confirmé que Siteverify renvoie **HTTP 400** avec `success: false` et `invalid-input-secret`. La version précédente ne lisait le JSON que si `response.ok` était vrai : ce refus de configuration était donc incorrectement classé `provider_unavailable`.

Le vérificateur lit maintenant les refus JSON structurés même sur HTTP non-2xx. Un succès n’est jamais accepté sur un statut HTTP d’erreur. Les réponses non JSON, le format inattendu et les exceptions restent refusés ; les journaux ajoutent `httpStatus`, la phase (`request`, `response_json`, `response_shape`) et un type d’erreur autorisé, sans message d’exception brut ni données sensibles.

Le journal de production fourni (`provider_unavailable`, requête terminée en 23 ms) ne conservait ni le statut HTTP Siteverify ni son corps. Il ne permet donc pas de conclure avec certitude à une mauvaise clé pour cette tentative précise. Le défaut de classification, lui, est reproduit et corrigé. Après déploiement, `siteverify / httpStatus: 400 / invalid-input-secret` établira qu’il faut remplacer le secret du Worker par la clé secrète du même widget que la clé publique, puis redéployer et recharger le formulaire.

Validation supplémentaire : 5 groupes de classification/sécurité, 11 contrôles du handler, types et build réussis ; 6 contrôles dans workerd dont un appel réel à Siteverify avec une clé **intentionnellement invalide**. Aucun secret de production, jeton valide, message utilisateur, stockage ou e-mail n’a été utilisé.

```sh
# Tests workerd isolés par défaut :
node tests/contact/turnstile-runtime-check.mjs
# Optionnel, appel réel avec uniquement des valeurs de test volontairement invalides :
TURNSTILE_LIVE_INVALID_KEY_TEST=1 node tests/contact/turnstile-runtime-check.mjs
```
