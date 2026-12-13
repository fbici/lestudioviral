# Correspondance des références — 21 images examinées

Les références ont été ouvertes et examinées pendant la seconde passe. Ce document décrit les correspondances de composition et les adaptations ; ce n’est pas une mesure automatisée de fidélité pixel par pixel.

| Référence fournie | Écran / réalisation | Adaptation ou limite explicite |
|---|---|---|
| `Creative_tech_studio_landing_page_f6585780.jpg` | Accueil FR : mécanisme, composition deux colonnes, cartes de savoir-faire, sélection et footer | Logo et image de mécanisme existants ; pas de fausses métriques, projets issus du CMS |
| `Designing_agency_about_page_UI_63c05d37.jpg` | À propos : photo, vision, mission / aspiration, trois valeurs | Photo illustrative générée ; historique daté non inventé, contenu à fournir |
| `Agency_contact_page_UI_design_b3ac8b44.jpg` | Contact : panneau photographique, grand titre, formulaire sombre et CTA doré | Formulaire réel plus complet, consentement et Turnstile conservés |
| `Luxury_services_catalog_UI_design_ce377b98.jpg` | Expertises : titre centré, domaines filtrables, cartes et icônes dorées | Métier du studio conservé ; pas de services de conciergerie inventés |
| `Boutique_page_UI_layout_6c0c9d90.jpg` | Boutique : deux grandes cartes, livres / suite numérique, bordures dorées | Maisons et liens Chariow existants ; visuel suite numérique illustratif, pas preuve d’un produit commercial |
| `Legal_page_UI_layout_534739c8.jpg` | Mentions légales / confidentialité : sommaire ancré et colonne de lecture | Contenu légal réel à confirmer par l’éditeur, pas de SIRET fictif |
| `Creative_404_error_page_UI_587de718.jpg` | 404 FR / EN : grand code, illustration cassée, message et bouton retour | Illustration existante statique ; header commun conservé |
| `Luxury_login_screen_UI_design_90f004ea.jpg` | Connexion : carte vitrée, logo, formulaire, fond mécanique | Mécanisme partagé ; pas de parcours « mot de passe oublié » sans API |
| `SaaS_admin_dashboard_UI_design_57f645b9.jpg` | Dashboard : cartes de compteurs, répartition en barres et anneau, contenus récents | Métriques de contenu, pas de faux revenus ou analytics de visiteurs |
| `Admin_data_table_user_interface_0879df1b.jpg` | Catalogue admin : tableau, statuts, recherche, pagination et édition | Pas de sélection / suppression de masse sans endpoint autorisé |
| `Admin_form_UI_layout_a0db9022.jpg` | Éditeur catalogue : contenu principal et panneaux latéraux publication / produit / couverture | Type et champs réels du catalogue ; langues / taxonomie avancées à raccorder si API développée |
| `Editorial_admin_form_UI_design_861893bd.jpg` | Éditeur article : titre éditorial, résumé, barre de mise en forme, aperçu, zone de dépôt, SEO et publication | Markdown sécurisé, pas WYSIWYG complet ; tags, catégories et couverture dédiée non feints |
| `Admin_blog_management_UI_daadfc46.jpg` | Gestion des articles : tableau, recherche, statuts, nouveau contenu, pagination | Auteur et catégorie non inventés lorsque l’API ne les expose pas ; publication planifiée non simulée |
| `Admin_category_management_UI_layout_e800d3b3.jpg` | Catégories : arbre, sélection, panneau d’édition et sélecteur d’icônes | Pas de réorganisation drag-and-drop ni changement de parent non pris en charge |
| `Admin_Testimonials_UI_Design_728ed578.jpg` | Témoignages : cartes citation / auteur, statut et édition | Pas de fausses étoiles, avatars ou option homepage inexistante |
| `Media_library_UI_dark_mode_05762bf2.jpg` | Médiathèque : grille, recherche, filtre, import, sélection, panneau de détail | Édition / suppression conditionnées aux capacités API ; dimensions calculées à partir des images chargées |
| `Inbox_admin_UI_dark_theme_6bfb87c6.jpg` | Boîte de réception : liste, message sélectionné, état, réponse et notes internes | Réponse via messagerie et endpoint notes existants, pas de service d’envoi inventé |
| `Admin_users_management_UI_e3e3f4b5.jpg` | Utilisateurs : recherche, tableau, pagination, statut et édition | Ni email, rôle, photo ou invitation fictifs ; création réelle dans Auth / backend |
| `Admin_settings_page_dark_theme_659da253.jpg` | Identité : deux cartes, logo / favicon, informations, interrupteurs, aperçu, sauvegarde | Deux onglets réellement disponibles, pas de rubriques SEO / langues / WhatsApp vides ; paramètres avancés conservés |
| `Admin_SEO_redirects_UI_d48c640f.jpg` | Redirections : recherche, filtres de code, tableau, états, édition / suppression | Codes 301 / 302 / 307 / 308 de l’API conservés |
| `Admin_audit_log_UI_design_f235881a.jpg` | Audit : tableau arrondi, recherche / période / action / filtres / CSV, badges, détails, pagination | Harmonie noir-or avec le shell ; IP absente indiquée ; export limité au lot chargé |

## Écrans complémentaires sans template propre

Les listes publiques, le studio, les pages CMS et l’accueil anglais héritent du shell et des tokens communs. La seconde passe apporte des compositions dédiées pour les détails projets, produits, expertises et articles ; les versions EN existantes partagent les composants de détail correspondants. Aucun nouveau parcours métier non demandé n’est ajouté.

## Fichiers visuels

- Logo : `web/public/brand/lsv-crest.jpg`, original conservé.
- Mécanisme : `web/public/images/hero-clockwork.png`, original réutilisé dans `ClockworkLens`.
- 404 : asset cassé original, statique.
- `studio-interior.jpg` et `digital-suite.jpg` : illustrations générées par IA. Le second ne représente pas un produit vendu attesté.
- Favicon : conversion de l’image d’origine vers un vrai conteneur ICO ; pas de nouvelle identité créée.
