# Contact Brevo, journal et expérience animée

## Branche de travail

Cette évolution est réalisée et publiée directement sur `main`, conformément à votre demande. Elle conserve la correction existante `4615e8f` sur les cookies des éditeurs.

## Ce que vous devez faire

### 1. Valider votre expéditeur dans Brevo (une seule fois)

Le destinataire est fixé à **lestudioviral@gmail.com**. Par défaut, cette même adresse est utilisée comme expéditeur, avec le nom **Le Studio Viral**.

Dans Brevo, ajoutez cette adresse dans les expéditeurs et validez le code reçu par e-mail. Votre compte doit autoriser l’envoi transactionnel. Une clé API seule ne valide pas l’adresse d’expédition et ne contourne pas les restrictions du compte.

Pour une meilleure délivrabilité, utilisez à terme une adresse sur un domaine que vous contrôlez, authentifié dans Brevo (DKIM/DMARC selon les instructions Brevo). Vous ne pouvez pas authentifier `gmail.com`, qui appartient à Google. Les limitations/réécritures éventuelles d’un expéditeur Gmail dépendent de Brevo et des règles des fournisseurs de messagerie.

### 2. Ajouter le secret dans Cloudflare

Sur le Worker **lestudioviral**, dans **Settings → Variables and Secrets**, ajouter :

| Nom | Type | Valeur |
|---|---|---|
| `BREVO_API_KEY` | **Secret** | Votre clé **API** Brevo — pas une clé SMTP |

La liaison de secret est déclarée dans `web/cloudflare.config.ts`. Ne pas utiliser un nom préfixé par `NEXT_PUBLIC_` pour cette clé. Ne pas la coller dans le dépôt ni dans le chat.

Pour changer l’expéditeur sans modifier le code, deux variables facultatives sont prises en charge :

- `BREVO_SENDER_EMAIL` : une adresse autorisée/validée dans Brevo ;
- `BREVO_SENDER_NAME` : le nom d’expéditeur, par défaut « Le Studio Viral ».

Le destinataire des notifications reste `lestudioviral@gmail.com`. La configuration Supabase, Turnstile et les liaisons de limitation de débit déjà utilisées par le formulaire doivent rester présentes. Redéployer le Worker après configuration selon votre procédure Cloudflare habituelle.

**Aucune nouvelle migration SQL n’est nécessaire pour cet envoi Brevo.** Il réutilise la table privée `contact_messages` existante.

Vérifiez également que votre politique de confidentialité décrit les prestataires réellement utilisés pour le contact : hébergement Cloudflare, conservation Supabase et notification Brevo.

### 3. Faire un essai réel

Depuis le formulaire public, envoyer une vraie demande et vérifier :

1. son apparition dans l’administration → Messages ;
2. la notification dans `lestudioviral@gmail.com` et, si besoin, dans les indésirables ;
3. son statut dans les journaux transactionnels Brevo ;
4. le bouton Répondre : il doit cibler l’adresse du visiteur, pas l’adresse du site.

Nous n’avons pas envoyé de véritable e-mail depuis l’environnement de développement : la clé et le compte Brevo ne sont pas accessibles ici. L’acceptation d’une requête par Brevo n’est pas une preuve de livraison dans Gmail ; les journaux Brevo permettent de suivre les rejets, blocages et remises.

## Comportement du formulaire

1. Vérification de l’origine, du format, de la taille, du consentement, des champs et de la limitation de débit.
2. Contrôle Turnstile, avec délai d’attente maximal et vérification du nom d’hôte.
3. Enregistrement privé dans Supabase **avant** la notification.
4. Envoi HTTPS à l’API transactionnelle Brevo, avec version HTML et texte.

Le template noir/or présente la personne, l’organisation facultative, le type de demande, l’objet, la date (heure du Bénin), le message et le lien vers l’administration. Toutes les valeurs du visiteur sont échappées dans le HTML. Son adresse est utilisée comme **Reply-To**, jamais comme expéditeur technique. Aucun accusé de réception automatique n’est envoyé au visiteur, pour éviter de transformer le formulaire en relais d’e-mails vers des tiers.

Si la configuration indispensable au stockage ou à Turnstile manque, le formulaire signale une indisponibilité et propose l’adresse e-mail directe. L’absence de clé Brevo ne bloque plus l’enregistrement d’une demande vérifiée : elle est conservée dans Messages sans notification, avec une réponse 202. Si la base refuse l’enregistrement, aucun e-mail n’est envoyé. Si le stockage réussit mais que Brevo échoue, la demande reste reçue et consultable dans Messages ; l’application ne prétend pas qu’un e-mail a été remis.

Le [guide contact et couvertures](CONTACT-COUVERTURES.md) détaille les deux clés Turnstile, la lecture de la clé publique au niveau du Worker à l’exécution et la résolution de la couverture enregistrée dans le CMS.

Un administrateur peut utiliser **Notifier l’équipe par e-mail** depuis la demande stockée. Cette opération ne crée pas de deuxième demande. Une clé d’idempotence liée à la demande est transmise à Brevo ; sa fenêtre de déduplication dépend du fournisseur. Ce bouton est une récupération manuelle, pas une file d’attente automatique ni une garantie de livraison. Les échecs sont journalisés avec la référence de demande et un code technique, sans clé API ni corps du message.

## Journal

- Cartes de liste refaites : texte à gauche et couverture à droite sur ordinateur ; image au-dessus sur mobile.
- Article à la une dans une composition plus large ; état sans image soigné.
- En détail : couverture dans le bloc d’introduction, à droite du titre, de l’extrait et des métadonnées. Le corps de lecture commence après ce bloc.
- Conservation des images éditoriales à leur emplacement dans le corps Markdown. Une image insérée dans le texte n’est pas automatiquement une couverture : utiliser le champ **Couverture de l’article** dans l’éditeur.
- Texte alternatif des couvertures récupéré depuis les médias, avec repli si nécessaire, et temps de lecture affiché.
- Français et anglais traités.

## Animations et finitions

- Apparitions décalées au défilement et lors de l’insertion de contenu ;
- légère profondeur 3D et lumière locale sur les cartes au pointeur ;
- zoom des couvertures, réactions des boutons, soulignement de navigation ;
- reflet doré animé sur le titre de l’accueil ;
- progression de page et bouton de retour en haut ;
- aucune interception du défilement natif ; contenu visible même sans JavaScript ;
- animations désactivées/réduites avec `prefers-reduced-motion` ; effets de pointeur réservés aux appareils adaptés ;
- mécanisme existant conservé, sans changement de son image ni de sa rotation ;
- administration exclue des effets publics.

## Validation

Les rapports et captures sont dans `docs/validation-brevo-motion/`. Les tests de contact utilisent des réponses HTTPS simulées, sans envoi réel. Les captures journal utilisent des articles fictifs dans le harness isolé, jamais insérés dans la base métier.

Depuis `web`, après installation des dépendances et avec Node ≥ 22.23.0 :

```bash
npm run typecheck
npm run build
npx --yes tsx@4.21.0 tests/contact/contact-check.ts
# Terminal dédié au harness de composants
npm run test:visual:serve
# Puis, dans un autre terminal
node tests/contact/experience-check.mjs
node tests/contact/form-check.mjs
# Aperçu public compilé, puis tests publics existants, séquentiellement
npm run start -- --host 0.0.0.0 --port 5173
node tests/cms/public-suite-check.mjs
```

Documentation fournisseur consultée :
- https://developers.brevo.com/reference/send-transac-email
- https://help.brevo.com/hc/en-us/articles/115000188150-Troubleshooting-Issues-with-Brevo-SMTP

### Résultats de cette livraison

- Types Worker et TypeScript : réussis.
- Build de production Vinext/Vite : réussi (avertissement connu de classification des routes).
- Contact / e-mail : 11 groupes de contrôles simulés réussis.
- Formulaire : 6 interactions testées (échec, conservation des champs, renouvellement CAPTCHA, nouvelle tentative, confirmation et adresse directe).
- Journal / détails : 15 vues responsive et 5 contrôles de mise en page/animation réussis.
- Régression publique : 28 vues, en-tête, navigation mobile, rotation du mécanisme, réduction des animations et routes privées vérifiés.
- Régression administration : 34 vues et 6 interactions réussies.
- Renvoi admin : contrôle HTTP réel sans session (401) et refus des origines externes (403).
- Template e-mail : prévisualisation navigateur à 760 et 390 px sans débordement ; ce n’est pas une certification de rendu sur tous les clients e-mail.

**Limite de validation :** envoi réel Brevo, délivrabilité Gmail, validation de l’expéditeur et configuration des secrets Cloudflare restent à vérifier dans votre environnement connecté.
