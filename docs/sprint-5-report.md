# Rapport de livraison — Sprint 5 : expertises et produits

**Statut :** pages publiques et modèles de données implémentés; aucun contenu commercial n’est publié par défaut.

## Livré

- Modèles Supabase pour les offres d’expertise traduites, disponibilité, mise en avant et ordre.
- Modèle produit avec type, modèle commercial, disponibilité, prix exact et devise, lien de vente externe et FAQ.
- Garde SQL qui refuse d’associer des détails commerciaux à un item qui n’est pas de type `product`.
- Policies RLS publiques limitées aux offres publiées et produits publics publiés; écritures réservées à l’administrateur actif.
- Brouillons des dix expertises initiales du prompt, sans descriptions inventées ni publication.
- Routes `/expertises`, `/expertises/[slug]`, `/produits`, `/produits/[slug]` avec états vides, détails conditionnels, prix formatés et CTA de vente uniquement si URL HTTPS et disponibilité confirmées.

## Vérification et prérequis

- `tsc --noEmit` et `npm run build` réussis après l’ajout des routes.
- Les tables et les brouillons doivent être importés dans un projet Supabase avant que ces pages puissent contenir des données.
- Les pages produit ne montrent ni prix ni achat si la base ne fournit pas explicitement ces informations.
- La revue UI détaillée reste reportée comme demandé.
