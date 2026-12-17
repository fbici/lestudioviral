# Studio : publications et protection du backoffice

## État de livraison

Implémentation et recette **locales** du 13 décembre 2026. Compilation de production réussie. Aucun déploiement Cloudflare, aucune migration Supabase distante, aucun secret de production consulté ou modifié, aucun facteur activé sur le compte du propriétaire par cette intervention. Le contact Gmail/Brevo reste inchangé.

## Studio et formulaires

- Hero plus lumineux : tracés de lumière originaux à la place des trois cartes flottantes. Palette noir/charbon/or préservée, mécanisme conservé avec ses **10 roues en rotation interne**, adaptation mobile et réduction des mouvements.
- Les créations restent dans Studio ; produits et ebooks restent dans Boutique. Les projets conservent leur propre présentation.
- Fiches dédiées `/studio/[slug]` et `/en/studio/[slug]`, couvertures importées, filtres de formats, présentation FR/EN identique. Si la traduction éditoriale anglaise manque, le contenu français publié est conservé avec la mention « Available in French » ; aucune traduction inventée.
- **Vidéo indépendante** : titre, description, couverture et URL HTTPS de vidéo YouTube, TikTok ou Facebook. Bouton vers la plateforme, sans iframe ni lecture automatique.
- **Série** : une seule fiche avec titre, description, affiche, nombre total d’épisodes et URL de l’épisode 1. Pas de gestion de fiches d’épisodes ; la suite se découvre sur la plateforme. Nombre entier de 1 à 10 000.
- **Musique** : titre, description, image et fichier audio importé. Lecteur natif sans lecture automatique ; prise en charge des requêtes HTTP partielles pour la navigation dans l’audio. MP3 recommandé pour rester léger ; formats importables MP3/OGG/WAV, plafond technique actuel de 50 Mo.
- Galerie et édition existantes conservées. Les anciennes créations restent lisibles sans la nouvelle table ; leur formulaire conserve leurs médias et permet de préciser leur format lors d’une prochaine modification.
- La publication vérifie description française, couverture, et selon le format audio ou URL vidéo. Les détails et les relations médias sont sauvegardés dans la même transaction SQL. Un brouillon vidéo incomplet reste enregistrable ; une série doit déjà avoir un nombre d’épisodes valide.

## Audit de sécurité et choix retenu

L’existant utilisait Supabase Auth, une liste d’administrateurs actifs, des cookies de session côté serveur, une limitation de connexion et des contrôles d’origine. Le chemin discret du bureau privé n’est pas une protection suffisante à lui seul.

Le choix recommandé et implémenté est **mot de passe + TOTP via Supabase**, activable volontairement par le propriétaire :

1. Le jeton est vérifié auprès de Supabase avant lecture de ses revendications d’assurance, puis le compte est vérifié dans `admin_users`.
2. Sans facteur déjà vérifié, l’administrateur peut encore se connecter pour préparer son appareil. Il n’est pas enrôlé de force lors du déploiement.
3. Dès qu’un facteur est vérifié, toutes les autorisations centralisées exigent une session **AAL2**, y compris API privées et import de médias. Le cookie intermédiaire de connexion ne permet aucune de ces actions.
4. Codes et connexion limités en fréquence ; contrôles same-origin sur les mutations, cookies HttpOnly/Secure en HTTPS/SameSite=Strict, réponses d’authentification non mises en cache. La limitation Cloudflare est une protection de fréquence, pas une garantie de blocage mondial exact ; Supabase conserve ses propres contrôles.
5. Écran Sécurité : QR personnel et clé manuelle, première confirmation de code, état actif. Le secret disparaît de l’écran après validation. Aucun remplacement silencieux d’un appareil vérifié, aucun bouton de désactivation ni récupération publique contournant le second facteur.
6. Événement d’activation journalisé sans QR, secret ou code. Correction couverte par régression : la réponse de connexion doit effectivement transmettre ses cookies, même quand les en-têtes sont un objet `Headers`.
7. La migration `006` exige également AAL2 pour les opérations d’administration **directes** sous rôle SQL `authenticated`. Les endpoints serveur autorisés continuent d’utiliser `service_role` après leurs propres contrôles.

**Limites importantes :** avant activation volontaire du TOTP, le compte reste protégé par son mot de passe et les contrôles existants, pas par un second facteur. La clé `service_role` reste un secret serveur puissant ; la MFA de ce site ne protège pas contre sa fuite, un accès compromis au tableau de bord Supabase ou une compromission du poste/appareil. Le MFA ne remplace ni mises à jour, ni surveillance, ni sauvegardes. Les tests ne constituent pas un audit d’intrusion de production.

## Ordre de mise en service — à effectuer par le propriétaire

Sauvegarder la base et conserver un accès indépendant au tableau de bord Supabase avant toute intervention. Vérifier que les migrations antérieures jusqu’à `202612130004` sont bien appliquées ; ne pas rejouer les anciennes migrations sur une base déjà initialisée.

1. Appliquer **une seule fois** `web/supabase/migrations/202612130005_creative_publications.sql` dans la base visée. Cette migration crée `creative_details`, étend atomiquement `cms_save_catalog` et demande le rechargement du schéma PostgREST. Elle préserve l’ancienne fonction comme `cms_save_catalog_base`, réservée au rôle serveur. Ne pas appeler la fonction de base depuis un client : les validations Studio sont dans l’enveloppe.
2. Déployer cette version de l’application par le circuit Cloudflare habituel. Aucune nouvelle valeur secrète n’est nécessaire au TOTP ; conserver la configuration existante, dont Supabase, stockage et Brevo. Vérifier la disponibilité TOTP dans Supabase Auth (fonction normalement activée par défaut).
3. Se connecter au bureau privé avec le compte existant et vérifier l’accès, le catalogue et l’écran **Sécurité**. En l’absence de migration `005`, la lecture ancienne reste possible mais l’enregistrement Studio indique explicitement la migration nécessaire.
4. Appliquer `web/supabase/migrations/202612130006_admin_assurance.sql`. Cette étape durcit les accès directs à la base ; un outil externe utilisant seulement un jeton utilisateur AAL1 pour administrer sera volontairement refusé. L’application serveur autorise encore la préparation initiale MFA du propriétaire.
5. Depuis Sécurité, préparer puis confirmer son TOTP selon la procédure ci-dessous. Ne pas activer un facteur via un ancien déploiement qui ne sait pas effectuer le challenge de connexion.
6. Recette distante : reconnexion en deux étapes, accès Sécurité, import d’une couverture et d’un petit MP3, publication d’une vidéo et d’une série de test, affichage public FR/EN et navigation audio. Vérifier qu’un visiteur non connecté reçoit 401 sur les API privées et ne voit pas de média privé. Archiver les contenus de recette. Vérifier également le formulaire de contact sans en changer la configuration.

Ne pas présenter les fonctionnalités comme actives en production avant ces étapes. Éviter les modifications de contenu concurrentes pendant les migrations. En cas d’échec SQL, la transaction est annulée ; identifier la cause plutôt que rejouer aveuglément une migration réussie. Si un retour applicatif devient nécessaire après activation MFA, garder une version qui sait gérer le TOTP ou restaurer cette version corrigée : **revenir à l’ancien login seul peut bloquer le propriétaire**. Ne pas supprimer les facteurs ni affaiblir les règles SQL comme solution de rollback automatique ; faire examiner la situation et préserver les nouvelles données Studio.

## Activation et récupération sans verrouillage

1. Garder ouvert un accès administrateur indépendant au projet Supabase, lui-même sécurisé. Vérifier d’abord l’accès et la procédure de récupération du compte hébergeur.
2. Dans le bureau privé → **Sécurité**, préparer le double facteur. Scanner le QR avec un authentificateur compatible TOTP ou saisir la clé manuelle. QR et clé donnent accès au facteur : ne pas les partager, ne pas les placer dans Git, un ticket ou une capture publique.
3. **Avant de confirmer**, sauvegarder la clé dans un gestionnaire de mots de passe chiffré ou utiliser la sauvegarde chiffrée de l’authentificateur. Tester si possible un deuxième appareil de confiance avec la même clé. Aucun code de secours à usage unique n’est généré par cette interface.
4. Confirmer avec le code de six chiffres ; conserver la session actuelle et tester une nouvelle connexion dans une autre fenêtre. Le formulaire doit demander le code après le mot de passe. Vérifier l’heure automatique du téléphone si les codes échouent.
5. En cas de perte, utiliser d’abord la sauvegarde de l’authentificateur ou la clé conservée. Si elles sont perdues, **pas de contournement par email ou par mot de passe seul dans le site** : intervention exceptionnelle d’un responsable disposant déjà d’un accès légitime indépendant au projet Supabase, identité du propriétaire vérifiée hors de la session bloquée, réinitialisation du facteur via les fonctions d’administration Auth officiellement prises en charge, puis révocation des sessions, changement du mot de passe si nécessaire et ré-enrôlement immédiat. Journaliser l’intervention sans secret. Ne jamais exposer la clé de service dans le navigateur ni ajouter un endpoint de récupération public.

## Option supplémentaire : Cloudflare Access

Bonne seconde couche ultérieure pour un bureau privé à propriétaire unique, mais non activée ici afin d’éviter un verrouillage par configuration externe. Après validation TOTP et préparation d’une procédure de secours : créer une application Access auto-hébergée, politique Allow limitée à l’identité du propriétaire, durée de session courte et protection des **chemins du bureau privé ET `/api/admin/*`**, pas uniquement de la page de connexion. Vérifier aussi les chemins imbriqués, le domaine canonique, les domaines alternatifs et les accès d’origine/preview qui pourraient contourner Access. Ne pas protéger globalement `/api/media/*` : ce chemin dessert aussi des images/audio publics ; sa confidentialité privée reste contrôlée côté application.

Tester en navigation privée, conserver une session de gestion Cloudflare indépendante, puis seulement renforcer la politique. Ne pas modifier Gmail, DNS ou l’authentification du domaine pour cette option. Si un fournisseur d’identité est retenu, suivre ses exigences et ne pas supposer qu’une simple adresse Allow assure à elle seule un second facteur indépendant.

Références officielles :

- https://supabase.com/docs/guides/auth/auth-mfa/totp
- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/

## Recette et preuves

`docs/validation-studio-security/` contient les rapports `auth.json`, `data.json`, `ui.json`, `pages.json`, `compiled.json` et les captures FR/EN. Fixtures et petit signal sonore déterministe sont uniquement des données de tests, pas des publications réelles.

Contrôles réussis :

- TypeScript (`npm run typecheck`) et compilation production (`npm run build`). Le bundler émet des avertissements de sourcemaps, découpage et CSS identique réémis ; compilation terminée sans erreur. Preview locale sans secrets de production, donc pas une preuve de fonctionnement d’une intégration distante.
- 15 vues du site compilé, de 320 à 1376 px : routes FR/EN, filtres, 404 de fiche absente, API privées 401, redirection de Sécurité, rotation interne réelle et absence de débordement.
- 8 vues peuplées FR/EN ; cycles création/réouverture/modification des trois formulaires spécialisés ; image décodée, audio lisible, aucune iframe/autoplay ; écran d’activation et étape MFA du login.
- Handlers réels de session/sécurité/import sous workerd avec Supabase simulé : 4 groupes, refus sans AAL2 après activation, mauvais code, panne fournisseur, compte inactif, cookies et déconnexion.
- Dépôt Studio et validation réels avec REST simulé ; pages asynchrones réelles de liste et détail FR/EN, filtres et 404.
- SQL réel sous PGlite : publication vidéo/série/musique atomique, rollback invalide, confidentialité brouillon/planification, AAL1 refusé et administrateur actif AAL2 autorisé.
- Régressions contact (11 contrôles), médias HTTP Range (206/416 et privé 404), catalogue/publication, formulaires partagés, backoffice (34 vues/6 interactions) et deuxième passe visuelle.

Scripts principaux dans `web/tests/contact/` : `studio-data-check.ts`, `studio-pages-check.mjs`, `studio-ui-check.mjs`, `studio-compiled-check.mjs`, `admin-security-check.mjs`. La recette peuplée utilise `npm run test:visual:serve -- --host 0.0.0.0 --port 5174` ; la recette compilée utilise `npm start -- --host 0.0.0.0 --port 5173` après compilation. Les tests SQL utilisent `tests/cms/database-check.mjs` avec PGlite disponible dans l’environnement de recette.
