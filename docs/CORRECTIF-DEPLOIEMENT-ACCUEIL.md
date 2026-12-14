# Correctif Cloudflare et journal de l’accueil

## Déploiement

Le journal fourni montre une compilation réussie, puis un refus d’upload : le Worker distant conserve `observability.issues.enabled: true`, absent de la configuration locale.

`web/cloudflare.config.ts` déclare désormais exactement ce réglage. Il est pris en charge par les types et le schéma du paquet `cf` installé. Après compilation, le fichier réellement consommé par l’upload (`web/.cloudflare/output/v1/workers/default/worker.config.json`) contient bien :

```json
{ "observability": { "issues": { "enabled": true } } }
```

Aucune utilisation de `--force`, aucune désactivation d’Issues, aucun changement de secrets ou d’autres réglages distants. Relancer le déploiement normal Cloudflare depuis le dernier commit de `main`, avec les commandes déjà configurées. En local, avec les accès Cloudflare appropriés : `cd web && npm run deploy` sous Node 22 compatible.

**Limite :** vérifications locales et du fichier généré uniquement ; aucun upload ni accès au compte Cloudflare n’a été effectué pendant ce correctif. Le prochain journal Cloudflare confirmera le déploiement réel. Si un autre réglage distant diverge ensuite, le comparer explicitement plutôt que forcer son écrasement. Les avertissements du bundler et de classification des routes ne sont pas la cause du refus d’upload signalé ; ils ne sont pas tous supprimés par ce correctif.

## Accueil

- `HomeDiscoveries` conserve ses produits, son invitation boutique, ses témoignages et son titre administrable.
- Le nouveau composant `HomeJournal` réutilise `JournalCard` : couverture à droite sur ordinateur, au-dessus du texte sur petit mobile.
- Un article : toute la largeur disponible. Deux articles : deux cartes équilibrées sur grand écran. Trois articles : une carte principale puis deux cartes complémentaires. Sur tablette étroite/mobile, passage à une colonne. Aucun article : section masquée.
- Aucun soulignement du titre ou de l’extrait. Titres d’articles en `h3` sous le titre de section `h2`, liens natifs accessibles au clavier et animations existantes conservées.
- Sans couverture renseignée, un visuel typographique LSV noir et doré occupe l’espace au lieu d’un vide. Il n’invente pas une couverture éditoriale ; lorsqu’une couverture est renseignée dans le CMS, elle est utilisée. Aucune donnée éditoriale de production n’a été modifiée ni vérifiée dans la base distante.

## Vérifications

Dossier de preuves : `docs/validation-home-journal/`. Les captures de cartes utilisent des données fictives dans le banc de test isolé, jamais publiées dans le CMS.

- TypeScript : PASS.
- Compilation de production : PASS.
- Configuration Worker générée : PASS, Issues activé.
- 48 cas responsive du journal d’accueil : 0/1/2/3 articles × avec/sans couverture × 320/390/540/820/1024/1376 px ; absence de débordement, pleine largeur, position du visuel, chargement des images, liens, focus clavier et hiérarchie des titres.
- Journal/pages détaillées/animations : 15 vues responsive et 5 contrôles, PASS.
- Production locale : 28 vues publiques et contrôles navigation, rotation du mécanisme, réduction des animations, authentification, PASS. La base et les secrets de production ne sont pas présents localement.

Rejouer depuis `web`, sous Node 22 :

```sh
npm run typecheck
npm run build
node tests/contact/cloudflare-config-check.mjs
# Serveur de fixtures dans un autre terminal :
# npx vite --config tests/visual/vite.config.ts
node tests/contact/home-journal-check.mjs
node tests/contact/experience-check.mjs
# Aperçu de production dans un autre terminal :
# npx vite preview --host 0.0.0.0 --port 5173
SCREENSHOTS=0 node tests/cms/public-suite-check.mjs
```

Les scripts enregistrent leurs rapports/captures dans les dossiers de validation indiqués dans leurs sources. Le contrôle de configuration ne contacte aucun compte Cloudflare.
