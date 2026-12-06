# Le Studio Viral — Architecture cible

**Statut :** proposition Sprint 0, à valider avant Sprint 1  
**Date :** 5 décembre 2026

## Contexte observé

Le workspace est vide : aucun dépôt Git, code applicatif, fichier de configuration, dépendance, test, ni ressource graphique n'est présent. Node.js, npm et Git sont disponibles sur la machine. Aucun choix technique existant n'est donc à préserver. Le périmètre et les contraintes viennent du cahier des charges fourni.

## Décisions proposées

- Une application **Next.js App Router + TypeScript**, organisée par domaines, pour le site public bilingue et l'administration.
- **Supabase PostgreSQL** comme source de vérité. Les contenus administrables sont modélisés en données traduites, pas dans les composants.
- **Supabase Auth** pour l'unique super-administrateur au lancement. Les contrôles d'accès sont côté serveur et renforcés par RLS; aucun secret de service ne va dans le navigateur.
- **Cloudflare R2** pour les médias, avec téléversements autorisés via URL signée émise par le serveur et contrôle de type/taille.
- **Cloudflare Workers** pour l'exécution Next.js. La voie à prototyper est vinext, actuellement indiquée comme voie par défaut par Cloudflare mais encore en bêta. OpenNext est le repli documenté si un écart de compatibilité bloque une fonction nécessaire.
- Interface éditoriale séparée par groupes de routes (`(site)` et `(admin)`), mais déploiement initial d'une seule application pour réduire l'exploitation.

Ces décisions gardent les frontières entre interface, accès aux données, authentification et médias remplaçables. Ne pas introduire de CRM, paiement ou espace client dans la première version.

## Structure applicative proposée

```text
web/
  app/[locale]/(site)/...       pages publiques FR/EN
  app/[locale]/(admin)/...      écrans protégés
  app/api/...                   endpoints contrôlés (si nécessaires)
  components/{ui,site,admin}/   composants partagés et propres à chaque espace
  features/{catalog,media,...}/ règles métier par domaine
  lib/{auth,db,i18n,storage}/   intégrations et utilitaires serveur
  styles/                       tokens et styles globaux
supabase/
  migrations/                   schéma, contraintes, RLS
  seed/                          données techniques uniquement
```

Les accès à Supabase/R2 restent dans des modules serveur dédiés. Les composants d'interface reçoivent des modèles métier étroits, sans connaître les clés ou détails d'infrastructure. Les pages publiques ne rendent que les enregistrements publiés; l'administration peut consulter brouillons selon les droits.

## Modèle de données de départ

Le schéma complet demandé dans le cahier des charges est conservé comme cible. Le premier lot de migrations doit commencer par les tables nécessaires au catalogue, aux médias, à l'administration et au contact; les autres tables sont ajoutées au sprint correspondant, sans créer d'écrans prématurés.

| Domaine | Tables proposées | Principes |
|---|---|---|
| Accès et audit | `admin_users`, `audit_logs` | Profil lié à l'identité Auth; rôle super-admin unique au lancement; journal des changements sensibles. |
| Catalogue éditorial | `catalog_items`, `catalog_item_translations`, `categories`, `category_translations`, `catalog_item_categories`, `tags`, `tag_translations`, `catalog_item_tags`, `technologies`, `catalog_item_technologies`, `catalog_item_relations`, `catalog_item_links` | Un item polymorphe typé (logiciel, plateforme, audiovisuel, musique, édition, produit); métadonnées communes et détails optionnels par type; textes FR/EN séparés. |
| Médias | `media_assets`, `catalog_item_media` | Métadonnées, clé R2, type MIME, dimensions, texte alternatif traduit, crédit et ordre; suppression contrôlée des objets orphelins. |
| Services | `service_offers`, `service_offer_translations` | Offre et contenu localisé, ordre, état de publication. |
| Blog | `blog_posts`, `blog_post_translations`, `blog_categories`, `blog_category_translations`, `blog_post_category_links` | Slugs localisés uniques; statut brouillon/programmé/publié; métadonnées SEO par langue. |
| Pages configurables | `pages`, `page_translations`, `page_sections` | Slug localisé et sections ordonnées de types explicitement supportés; pas de HTML arbitraire. |
| Retours éditoriaux | `testimonials`, `testimonial_translations` | Non publiés par défaut; uniquement avec provenance et autorisation réelles. |
| Contact et configuration | `contact_messages`, `site_settings`, `navigation_items`, `navigation_translations`, `redirects` | Entrées validées, paramètres structurés, navigation localisée et redirections contrôlées. |

Conventions à appliquer : clés UUID, timestamps UTC, contraintes FK explicites, index sur slugs/statuts/ordres, unicité `(entity_id, locale)` et slug par locale, `published_at` distinct du statut, valeurs d'énumération documentées. Ne jamais fabriquer de projets, témoignages, chiffres ou clients : les états vides sont normaux jusqu'à saisie réelle.

## Langues et routes

Locales initiales `fr` et `en`, avec français comme langue par défaut à confirmer. Toutes les chaînes de navigation et tout contenu administrable sont localisés. Les URL canoniques, alternates `hreflang`, métadonnées et slugs doivent être déterministes par locale. Une traduction manquante ne doit pas produire de page vide trompeuse : règle de repli à décider pendant l'implémentation du catalogue.

## Sécurité et exploitation

- Valider les entrées côté serveur et en base; protéger les actions mutantes contre les requêtes intersites.
- Authentification à facteur renforcé si disponible; limitation des tentatives de connexion et des formulaires publics.
- RLS par défaut restrictive; policies testées avec rôle anonyme, authentifié et administrateur.
- Secrets uniquement dans les variables d'environnement/gestionnaire de secrets; aucune donnée sensible dans le dépôt.
- Téléversements directs vers R2 avec URL signée à courte durée, clés générées côté serveur, type et taille autorisés en liste blanche.
- Sauvegardes PostgreSQL et restauration vérifiées avant production; journal d'audit non modifiable via interface ordinaire.
- CSP, en-têtes de sécurité, validation des URL externes et journalisation sans contenu sensible.

## Décisions encore ouvertes

1. Nom de domaine et préférence de langue par défaut.
2. Compte, méthode de récupération et MFA du super-administrateur.
3. Région Supabase, contraintes de résidence et politique de sauvegarde.
4. Quotas/limites R2 et politique de dérivés d'images.
5. Inventaire réel des projets, images, textes et droits de publication.
6. Choix vinext ou OpenNext après le prototype compatible avec les fonctions réellement nécessaires.

