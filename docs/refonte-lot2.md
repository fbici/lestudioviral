# Le Studio Viral — Livraison de la seconde passe

**13 décembre 2026 · branche `refonte/front-noir-or`**

Cette livraison poursuit la première passe (`2b20b7b`). Le code de la seconde passe est enregistré dans **`c9452bf`**. Les API, migrations, protections de session et secrets n’ont pas été modifiés. Le raccordement réel Supabase / Turnstile est réservé à l’agent VS Code, conformément à votre demande.

**Push tenté, non effectué :** Git a répondu `could not read Username for 'https://github.com': terminal prompts disabled`. Aucun déploiement Cloudflare n’a été lancé. Un bundle Git accompagne la livraison pour récupérer les commits, puis les pousser depuis votre environnement authentifié.

## Ce qui a été ajouté

### Administration

- **Journal d’audit dédié** : tableau sombre arrondi, recherche, périodes 24 h / 7 j / 30 j / toutes dates, filtre d’action, filtres avancés par administrateur et entité, badges colorés, détail des métadonnées, pagination et téléchargement CSV. L’export concerne toutes les lignes **chargées et filtrées**, et non la seule page visible ; protection contre les formules de tableur. Aucune adresse IP n’est inventée.
- **Identité de marque** : deux cartes visuels / informations, import logo et favicon via l’API média existante, champs URL, nom, slogan, interrupteurs dorés, aperçu, annulation, indicateur de modifications et états d’échec. Les paramètres avancés restent accessibles dans un onglet séparé.
- **Application publique de la marque** : lecture de `site_settings` / `brand.identity`, logo et nom partagés, slogan du footer, favicon et filigrane optionnel. En l’absence de configuration, le logo original et les valeurs existantes restent utilisés. Les titres spécifiques des pages restent éditoriaux ; le titre racine utilise le nom et le slogan.
- **Catalogue création / édition** : formulaire commun à deux colonnes, panneau publication, couverture, boutique, prix et disponibilité. Correction côté formulaire de l’oubli de `storeKey` et `coverImageUrl` dans les données d’édition ; leur omission réinitialisait ces valeurs dans l’API actuelle.
- **Éditeur d’articles** : barre de mise en forme fonctionnelle, sélection gras / italique / titres / citation / lien / liste / image, aperçu du rendu, compteur, import et dépôt d’image dans le contenu. Le corps reste une chaîne Markdown compatible avec le champ `body` existant. Il s’agit d’un sous-ensemble Markdown explicite, pas d’un traitement de texte WYSIWYG complet.
- **Catégories** : sélecteur d’icônes illustré, recherche et code d’icône conservé pour les valeurs personnalisées.
- **Médiathèque** : grille de vignettes, sélection dorée, filtre par format, panneau de détail avec dimensions réelles des images, lecture audio / vidéo et import. L’édition de texte alternatif et la suppression sont visibles mais **désactivées lorsque l’API ne déclare pas les capacités correspondantes** ; aucun succès fictif.

### Site public

- **Détails projets FR / EN** : couverture, résumé, catégories, sections numérotées, contexte / objectifs / solution, fonctionnalités, informations de réalisation, technologies, liens, galerie et projets associés. Seuls les champs renseignés sont affichés.
- **Détails produits** : visuel, état de disponibilité, prix réel, destination d’achat existante, description, fonctionnalités, public et FAQ accordéon. Pas de note, de remise ou d’avis inventés.
- **Détails expertises** : hero éditorial, bénéfices et appels à contact.
- **Articles FR / EN** : titre, date et catégories réelles, temps de lecture, colonne de lecture, progression et rendu Markdown sécurisé. React échappe le texte ; le HTML brut n’est jamais injecté. Les URLs du contenu sont limitées à HTTPS ou aux chemins locaux absolus.
- **Accueil anglais** : section studio et valeurs traduites, ancre « About » fonctionnelle ; le lien vers la présentation française est annoncé comme tel.
- **Boutique** : second visuel distinct pour la carte du Studio Viral. `digital-suite.jpg` est une **illustration générée par IA**, et non une photo d’un produit réellement vendu. Les destinations Chariow et les marques existantes sont conservées.
- **Favicon** : correction du fichier d’origine, qui portait une extension `.ico` mais contenait un JPEG ; conversion vers un véritable ICO multirésolution à partir du visuel existant.

Le mécanisme de la première passe est conservé : même image source, dix découpes en rotation, pas de zoom, arrêt en réduction des animations. Le header partagé et le logo original sont conservés.

## Vérifications terminées

| Vérification | Résultat |
|---|---|
| TypeScript `tsc --noEmit` | Réussi |
| Génération des types Cloudflare Worker | Réussie |
| Build de production Vinext / Vite | Réussi |
| Site public réel, 14 routes × 2 largeurs | **28 rendus**, HTTP 200, aucun débordement horizontal, aucune erreur JavaScript non interceptée |
| Administration isolée, 14 vues × 2 largeurs | **28 rendus**, aucun débordement ni erreur JavaScript non interceptée ; 9 contrôles métier de la suite initiale |
| Seconde suite, 9 vues × 2 largeurs | **18 rendus** supplémentaires ; filtres audit, détail, CSV téléchargé, protection formule, erreurs / reprise, paramètres, conservation des champs catalogue, mise en forme, import échoué, FAQ et URLs sûres |
| Navigation / protection | Header public commun, menu mobile, logo existant, rotation effective, réduction des animations, 404, 5 endpoints privés en 401 et redirection vers login |
| `git diff --check` | Réussi avant commit du code |

Largeurs : **1376 et 390 px**. Rapports reproductibles : `docs/validation/public-check.json`, `admin-check.json`, `second-pass-check.json`. Les captures contenant une bannière « validation isolée » utilisent exclusivement des données fictives de test. Les fiches publiques avec contenu sont testées dans ce même environnement isolé : **elles ne prouvent pas un raccordement Supabase de production**.

Deux exécutions simultanées avec captures ont été interrompues après expiration du délai ; les suites ont ensuite été relancées séquentiellement et sont toutes passées. Le build avertit de l’absence des secrets de production ; ce n’est pas une validation de l’authentification ou des envois réels.

## Conformité et limites visuelles

Les **21 références ont maintenant été ouvertes et examinées**, y compris la nouvelle référence Audit Logs. Le tableau de correspondance se trouve dans `refonte-maquettes.md`. Le rapport de première livraison est historique : ses mentions « références non examinées », « sélecteur d’icônes à réaliser », « même visuel boutique » et « écran audit générique » sont dépassées par cette passe.

Il ne s’agit toujours pas d’une certification pixel par pixel. Les templates appartiennent à plusieurs univers et sont harmonisés autour de la marque existante, d’un shell commun et du contenu réellement exposé par les API. Restent volontairement exclus : fausses statistiques financières, identités / avatars d’utilisateurs inventés, rôles non exposés, faux avis étoilés, dates d’histoire non vérifiées, boutons opérationnels sans endpoint, simulation 3D du mécanisme. L’historique daté de la page À propos exige du contenu réel ; il n’a pas été inventé pour remplir le template.

## Reprise

Lire **`reprise-vscode.md`** avant de raccorder les API : le défaut préexistant de correspondance `settings` / `audit` / `users` vers les tables Supabase est précisément décrit. Les nouvelles vues présentent des états d’erreur honnêtes tant que ce défaut et la configuration ne sont pas traités.
