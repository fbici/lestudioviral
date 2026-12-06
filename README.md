# Le Studio Viral

Dépôt du projet Le Studio Viral. Le Sprint 0 a cadré l'architecture, le modèle de données, les wireframes et la direction artistique. Le Sprint 1 initialise l'application dans `web/` et vérifie la cible Cloudflare.

Les décisions de conception sont dans [`docs/`](docs/architecture.md). Le code de l'application se trouve dans [`web/`](web/README.md).

## Livrables Sprint 0

- [Architecture et modèle de données](docs/architecture.md)
- [Wireframes fonctionnels](docs/wireframes.md)
- [Direction artistique et design system](docs/design-system.md)
- [Décision Cloudflare et risques](docs/cloudflare-decision.md)
- [Rapport Sprint 1](docs/sprint-1-report.md)
- [Application web et commandes](web/README.md)

**Statut : Sprint 1 partiellement terminé; Sprint 2 implémenté, revue visuelle en attente.** L'environnement utilise Node 22.14.0; le build Worker exige au moins 22.18.0, et le CLI `cf` exige 22.23.0. Après mise à niveau, relancer `npm ci`, le build et l'aperçu local, puis vérifier le rendu aux largeurs prévues avant de proposer le Sprint 3.

## État actuel

Sprint 3 : accueil public implémenté; TypeScript et build Cloudflare réussis depuis une copie de validation isolée. Aperçu local : http://127.0.0.1:4173/. Voir [le rapport Sprint 3](docs/sprint-3-report.md). La revue visuelle aux cinq largeurs reste à faire.


## Current progress - 6 December 2026

Sprints 7 to 11 are in progress: public FR/EN journal, contact, admin login, catalog, articles, contact messages, and media upload are present. They are not all complete. See the [Sprint 7](docs/sprint-7-report.md), [Sprint 8](docs/sprint-8-report.md), and [Sprints 9-11](docs/sprint-9-11-report.md) reports for remaining work.

Supabase/Cloudflare setup and the real legal details are still required before activation. See [external setup](docs/external-setup.md). TypeScript and the Worker build passed from the isolated local copy at web/.sprint3-validation. Nothing was published or pushed.
