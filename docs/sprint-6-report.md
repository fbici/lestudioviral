# Rapport de livraison — Sprint 6 : studio créatif et boutique

**Statut :** pages de galerie/boutique et livraison R2 implémentées; contenu et stockage actifs après configuration Supabase/R2.

## Livré

- Galerie `/studio` lisant les entrées créatives publiées depuis le catalogue, avec filtres média, images, vidéos, audio et éditions PDF.
- Boutique `/boutique` listant les ressources configurées dans les fiches produit et ouvrant les achats par lien HTTPS externe seulement.
- Questions de prix, disponibilité et FAQ réutilisées depuis les données produit; aucun paiement intégré.
- Migration des médias avec types MIME autorisés, taille maximale enregistrée à 50 Mo, dimensions, textes alternatifs FR/EN et associations ordonnées.
- Binding Worker `MEDIA` pour le bucket R2 `lsv-media` et endpoint de lecture qui vérifie le rattachement à un item public dans Supabase avant de lire l’objet.
- En-têtes anti-sniff et CSP restrictive sur les médias.
- Canal officiel WhatsApp du prompt ajouté comme lien communauté dans la page d’accueil et la boutique.
- Menu mobile natif ajouté pour rendre les routes principales atteignables sur petit écran.

## Vérification et prérequis

- `tsc --noEmit` et `npm run build` réussis; routes `/studio`, `/boutique` et `/api/media/:key+` détectées.
- Supabase doit exécuter la migration `202612060003_media.sql`; le bucket R2 `lsv-media` doit être créé avant livraison publique.
- Il n’y a pas encore d’écran d’upload/médiathèque ni de traitement de dérivés; cela est prévu au Sprint 11. L’affichage média fonctionne dès que les objets et leurs métadonnées existent.
- Les tests avec de vrais objets et un vrai bucket n’ont pas été possibles faute d’identifiants Cloudflare/Supabase.
- Design non validé; la revue est réservée au travail commun demandé.
