# Rapport Sprint 7 — Journal, pages publiques et contact

## Livré

- Liste et détail des articles publiés en français et en anglais, avec recherche, catégories, métadonnées SEO et temps de lecture. Le contenu est rendu comme texte et paragraphes; aucun HTML arbitraire n'est interprété.
- Accueil relié aux articles récents lorsqu'ils existent; le lien Journal ouvre désormais la route du blog.
- Page « À propos » alimentée par les sections publiées et un registre de types limités.
- Pages Mentions légales et Confidentialité présentes. Les informations de l'éditeur, de l'hébergement et du responsable de traitement sont explicitement à renseigner avant publication.
- Formulaire de contact avec consentement, validation serveur, honeypot, Turnstile, limitation Cloudflare et insertion privée via la clé Supabase de service.
- Schéma éditorial et contact ajouté dans `web/supabase/migrations/202612060004_editorial_contact.sql`.

## À configurer

- Appliquer les migrations 001 à 004 dans l'ordre, puis configurer Supabase et les secrets Turnstile/contact.
- Aucun email de notification n'est envoyé : aucun fournisseur ni compte d'envoi n'a été fourni. Les messages sont enregistrés dans `contact_messages` et consultables dans Supabase; l'écran admin de traitement des demandes reste à créer.
- Les mentions légales et la politique de confidentialité doivent être complétées avec les informations exactes du propriétaire avant mise en ligne.

## Vérification

La compilation TypeScript et le build Worker sont vérifiés séparément sur la copie de validation locale. Le comportement avec le vrai projet Supabase reste à valider après configuration des identifiants.
