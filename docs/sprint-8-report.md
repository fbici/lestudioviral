# Rapport Sprint 8 — Langues et contenus localisés

## Livré

- Routes anglaises `/en`, `/en/projects`, `/en/projects/[slug]`, `/en/blog` et `/en/blog/[slug]`.
- Les routes anglaises ne présentent que les contenus possédant effectivement une traduction `en`; il n'y a pas de traduction automatique ou de faux texte.
- Les consultations de catalogue et de journal prennent déjà une locale, les slugs et métadonnées sont propres à la langue.

## Limites restantes

- Les routes Expertises, Produits, Studio, Boutique, Contact, À propos, Confidentialité et Mentions légales n'ont pas encore leur parcours anglais complet.
- Il faut ajouter une navigation de langue persistante et les liens `hreflang`/canonical avant de considérer le SEO bilingue fini.
- Les routes anglaises utilisent des chemins dédiés; il n'y a pas encore de redirection de langue basée sur les préférences navigateur.
