# Pages publiques, contenus anglais et catégories d’expertises

## Périmètre et décisions confirmées

- Préserver l’accueil, l’identité noire/or, le portrait du fondateur, le vrai mécanisme à dix roues et le fonctionnement contact/Brevo confirmé par le propriétaire.
- Utiliser les contenus français publiés sur le site anglais lorsqu’aucune traduction anglaise n’existe, avec une indication visible **Available in French** ; ne pas fabriquer de traduction éditoriale.
- Conserver Gmail pour le moment. Aucune modification de l’expéditeur, des secrets, de l’authentification ou du fournisseur d’envoi.
- Éditeur confirmé : **SALAOU Souleyman Akorédé**, activité individuelle au Bénin, sous le nom Le Studio Viral. Aucun numéro d’entreprise, adresse postale, certification ou résultat commercial inventé.

## Interface et contenu

- Boutique : en-tête composé, illustration de l’univers numérique, accès direct aux deux univers, vrais boutons Chariow et WhatsApp ; destinations externes inchangées.
- Studio : mécanisme d’origine conservé, titre correctement espacé, strates de composition visuelle, rythme sonore et mouvement ; bouton vers la galerie. Animations désactivées si le visiteur demande une réduction du mouvement.
- Autres pages : titres publics harmonisés sans changer les compositions, champs de recherche/sélection adoucis, filtres en pastilles, boutons de retour cohérents ; pas de modification des styles de l’accueil.
- À propos : fondateur et éléments approuvés conservés ; quatre disciplines, démarche en quatre étapes et cadre de collaboration ajoutés, sans faux chiffres, clients ou parcours.
- Les nouveaux textes À propos et légaux sont exposés dans le CMS « Textes, images et liens existants ». Les anciennes sections personnalisées sont conservées. La saisie et publication FR/EN restent séparées.

## Publications sur le site anglais

Les dépôts publics de journal, expertises, produits, projets et créations demandent les traductions `in.(en,fr)` pour une visite EN et choisissent **EN en premier, sinon FR** pour chaque élément. La sélection FR reste française. Le choix s’opère sur les éléments déjà publiés et visibles via les règles existantes ; ni brouillons ni publications futures ne sont rendus publics par ce changement.

- Un élément apparaît une fois ; les catalogues partiellement traduits ne sont plus vides et ne masquent plus systématiquement les éléments FR-only.
- Les cartes gardent le vrai slug de la traduction choisie, les pages de détail EN peuvent résoudre le slug FR et affichent la mention de langue ; l’interface reste anglaise.
- Le passage FR → EN depuis un détail recherche d’abord le slug EN, sinon le slug FR du même identifiant public ; faute de contenu accessible, retour à l’index.
- Les catégories et témoignages disposent également d’un repli FR explicite pour leur contenu. Les textes de navigation et les pages CMS générales ne reprennent pas silencieusement la version française.
- Les limites, pages, comptes et contraintes de publication restent appliqués aux lignes parentes du catalogue.
- Une ancienne requête éditoriale À propos utilisait le nom de table au lieu de l’alias PostgREST : filtre et ordre utilisent désormais `sections`. Cela corrige la construction de la requête ; le journal de production générique 400 seul ne prouvait pas sa cause exacte.

## Catégories d’expertises — migration nécessaire

Ancien comportement : un filtre codé en dur cherchait des mots du titre/description. Le premier groupe correspondant gagnait ; le mot « développement » pouvait donc classer une expertise IA ou design dans Développement, sans choix dans le CMS.

Nouveau comportement : les expertises sont liées aux **catégories existantes** du back-office par `service_offer_categories`. Plusieurs catégories peuvent être cochées. Il n’existe plus de déduction par mots-clés. Les filtres publics sont issus des catégories actives liées aux expertises publiées ; leur identifiant, pas leur nom, pilote la sélection. Une catégorie sans offre publiée n’apparaît pas comme filtre vide. Les catégories existantes de la taxonomie partagée restent utilisables : aucun nouveau type de catégorie incompatible n’est ajouté.

### Déploiement

1. Sauvegarder la base comme avant toute migration.
2. Appliquer les migrations précédentes si nécessaire, dont `202612130002_service_illustrations.sql`.
3. Appliquer **`web/supabase/migrations/202612130003_service_categories.sql`**. Elle crée la relation, ses droits/RLS et remplace la fonction transactionnelle `cms_save_service` en conservant les illustrations et traductions.
4. Si nécessaire, rafraîchir le cache PostgREST : `notify pgrst, 'reload schema';`.
5. Déployer le dernier code.
6. Dans le back-office → Expertises, ouvrir chaque expertise existante, cocher les catégories appropriées puis enregistrer. Sans choix, elle apparaît **Non classée / Unclassified**, pas dans Développement par défaut.

Aucune classification des anciennes expertises n’est inventée par la migration. Un champ de catégories omis conserve les relations existantes ; une liste vide les retire explicitement. Un identifiant inexistant ou une catégorie inactive entraîne un refus transactionnel. Les images et traductions sont conservées si elles ne sont pas modifiées. La suppression d’une catégorie encore utilisée est protégée par clé étrangère.

Avant migration, le catalogue reste lisible et non classé ; le CMS explique la migration manquante. L’API refuse un nouveau champ de catégories si la relation n’existe pas, pour éviter qu’une ancienne fonction ne l’ignore en silence. Les états de migration images et catégories sont traités distinctement.

**Migration seulement testée dans PostgreSQL isolé ici, pas appliquée à la base de production.**

## E-mails : logo et indésirables

### Ce que le code change

Le message HTML contient le logo réel `/brand/lsv-crest.jpg` via une URL HTTPS absolue de l’origine du site. Le texte alternatif identifie le studio. Le texte brut, l’échappement des messages, le destinataire fixe, le Reply-To du visiteur, l’enregistrement préalable et l’idempotence sont préservés. Aucun message réel n’a été envoyé pendant ces tests.

### Ce que le code ne contrôle pas

- **Avatar de l’expéditeur** : la lettre « L » dans Gmail n’est pas le logo HTML du message. Son affichage dépend de la messagerie, du contact enregistré, du profil et, selon le cas, de dispositifs d’identité de domaine. Le logo de contenu n’impose pas un avatar. Ajouter une photo au compte/contact peut aider l’affichage local, sans garantie pour les autres destinataires ou les messages envoyés par un prestataire.
- **Classement** : le code ne peut pas garantir l’arrivée dans la boîte principale. Marquer un message légitime « Non spam » peut améliorer son traitement pour cette boîte, mais ce n’est pas une correction universelle de l’authentification.
- **Gmail sans domaine propre** : le studio ne contrôle pas le DNS de gmail.com et ne peut pas y publier ses propres enregistrements d’authentification pour Brevo. Le fournisseur peut assurer une partie de l’authentification avec ses propres domaines ; cela ne prouve pas l’alignement du domaine du champ From.

### Vérifications utiles sans changer l’envoi fonctionnel

Dans Gmail, ouvrir une notification → « Afficher l’original » et examiner les résultats SPF, DKIM et DMARC et leurs domaines, sans partager le corps privé ni les en-têtes complets publiquement. Vérifier aussi dans Brevo les événements de livraison et l’expéditeur validé. Éviter les essais répétés marqués spam. Un filtre Gmail **personnel**, limité à l’expéditeur exact réellement reçu et au préfixe d’objet `[LSV`, peut aider à classer les notifications légitimes ; ne pas désactiver globalement le contrôle du spam.

À terme, un domaine possédé par le studio permettra une authentification d’envoi adaptée à Brevo (DKIM/DMARC et SPF selon la configuration recommandée par le fournisseur). Ce changement n’est pas effectué dans cette intervention.

Référence : [Consignes Google pour les expéditeurs](https://support.google.com/mail/answer/81126?hl=fr), notamment authentification, alignement et réputation. Aucun diagnostic d’authentification du message réel ne peut être établi sans ses résultats de vérification.

## Pages légales — contenu et limites

Pages FR/EN disponibles et reliées au pied de page :

| FR | EN |
| --- | --- |
| `/mentions-legales` | `/en/legal` |
| `/confidentialite` | `/en/privacy` |
| `/conditions-utilisation` | `/en/terms` |
| `/cookies` | `/en/cookies` |
| `/informations-achats` | `/en/purchases` |

Contenus : identité confirmée, contact, services utilisés, propriété intellectuelle, usages du site, contact et absence de contrat automatique, données collectées, finalités, destinataires techniques, transferts, conservation, droits, sécurité, services tiers, achats externes et prestations sur devis.

**Ce n’est pas une garantie juridique ou une certification de conformité.** Les informations suivantes restent à confirmer et/ou mettre en pratique : adresse professionnelle à publier, éventuelles immatriculations exigées par le statut réel, région Supabase, garanties contractuelles et transferts, durée de conservation/purge effective, formalités APDP applicables, et CGV des véritables vendeurs sur chaque boutique. Aucune rétractation, garantie légale ou voie de recours impérative n’est écartée arbitrairement. La page Achats n’est pas présentée comme des CGV complètes.

Les mentions de conservation ne prétendent pas qu’un mécanisme automatique de suppression existe. Aucun bandeau de consentement fictif ni certification BIMI n’est ajouté. Le code actuel ne contient pas de script marketing/analytics ; tout ajout ultérieur de traceurs ou de médias tiers doit entraîner une revue des informations et du mécanisme de choix nécessaire.

Références consultées : [APDP Bénin](https://apdp.bj/), [présentation officielle des missions et formalités APDP](https://archive.apdp.bj/wp-content/uploads/2022/01/Decouverte_APDP_Pt_YD_re.pdf), [politique Cloudflare](https://www.cloudflare.com/privacypolicy/). Faire vérifier les obligations propres à l’activité avant de considérer le dispositif comme complet.

## Validation et limites opérationnelles

Rapports et captures ciblées dans `docs/validation-public-polish/`. Les tests distinguent systématiquement l’interface, les fournisseurs simulés et la base PostgreSQL isolée. La prévisualisation locale n’a pas les secrets de production et ne contient pas les publications réelles du CMS. Ne pas déduire de son état vide que les données ont été supprimées. Aucun contenu utilisateur ou secret n’est ajouté au dépôt par les tests.

### Résultats de recette

- Vérification TypeScript et build de production : réussis.
- Site compilé : **48 vues** ciblées FR/EN (dont les cinq documents légaux sur mobile) et **6 groupes** d’assertions ; aucune erreur JavaScript ni débordement horizontal.
- Régression bilingue : **44 vues** et contrôles de bascule de langue, menu mobile et modèles de pages. Le test de mise en page neutralise le script Turnstile tiers ; les tests CAPTCHA séparés gardent leur propre simulation et ne délivrent aucun vrai jeton.
- Régression publique générale : **28 vues**, navigation, mécanisme animé et réduction du mouvement, pages protégées et sept API refusant les accès anonymes.
- Back-office isolé : **28 vues + 3 mutations** ; suite CMS **34 vues + 6 interactions**.
- Catégories : **4 groupes UI**, **2 groupes sur le véritable handler API** avec adaptateurs d’authentification/REST simulés ; PostgreSQL/PGlite **13 groupes**, dont la nouvelle relation et sa sécurité.
- Publications et e-mail : **4 groupes** de repli éditorial/logo ; locales d’expertises : **3 groupes**.
- Régressions contact : **11 groupes handler**, **5 groupes vérificateur** ; interface **6**, récupération CAPTCHA **2**, illustrations **16** plus import/retrait/absence de migration.
- Configuration de déploiement : vérification réussie. Aucun déploiement Cloudflare, changement de secrets ou test d’e-mail réel effectué ici.

La suite publique CMS supplémentaire, redondante avec la régression publique générale, a dépassé sa fenêtre d’exécution : elle n’est pas comptée comme réussie ; son ancien rapport n’a pas été réécrit. Les autres nombres ci-dessus correspondent aux sorties PASS observées. Les captures ciblées complètes sont regroupées dans `validation-public-polish`.
