# Joris Suarez · Portfolio

Portfolio de Joris Suarez, développeur web et UI designer à Lyon depuis 2017.
En ligne sur **https://suarezjoris.github.io/Portfolio/**.

DA noire, lumière froide, or rare. Au chargement, une ligne de lumière s'ouvre et 18 000 particules forment un orbe d'anneaux brisés ; au scroll, il se recompose en « SJ ». Tout est généré en code : aucune image, aucune vidéo.

## Stack

- [Astro](https://astro.build) 7 + TypeScript (site statique, multi-pages)
- [Three.js](https://threejs.org) : orbe de particules et shaders maison
- [GSAP](https://gsap.com) ScrollTrigger + [Lenis](https://lenis.darkroom.engineering) : scroll fluide et animations
- Polices Jost et JetBrains Mono embarquées via Fontsource

**Aucun traceur, aucun service tiers côté visiteur.** Les dépôts GitHub sont récupérés au moment du build, pas dans le navigateur.

## Lancer en local

```sh
npm install
npm run dev       # http://localhost:4321/Portfolio/
npm run build     # vérifie les types puis construit dans dist/
npm run preview   # sert dist/
```

Node 22.23 ou plus récent.

## Où modifier quoi

| Quoi | Fichier |
|---|---|
| Textes FR / EN (bio, processus, contact…) | `src/i18n/ui.ts` |
| E-mail, réseaux, stack | `src/data/site.ts` |
| Projets phares (`public: false` pour masquer) | `src/data/projects.ts` |
| Expériences du Lab | `src/data/lab.ts` |
| Articles du blog | `src/content/blog/fr/*.md` et `src/content/blog/en/*.md` |
| Couleurs et composants de la DA | `src/styles/theme.css` |
| Scène du hero (orbe → SJ) | `src/scripts/scenes/signal.ts` |

### Écrire un article

Copier `src/content/blog/fr/modele-article.md`, changer l'en-tête et mettre `draft: false`. Un brouillon (`draft: true`) n'apparaît qu'avec `npm run dev`, ou en build avec `PUBLIC_SHOW_DRAFTS=1`.

### Dépôts GitHub

`src/lib/github.ts` interroge l'API GitHub au build, en ignorant les forks et ce dépôt. Sans réseau, le build utilise l'instantané `src/data/github-snapshot.json`. `GITHUB_OFFLINE=1 npm run build` force l'instantané.

## Pages

| FR | EN |
|---|---|
| `/` | `/en/` |
| `/travaux/` | `/en/works/` |
| `/a-propos/` | `/en/about/` |
| `/lab/` (+ démos `/lab/couches/`, `/lab/verre/`) | `/en/lab/` |
| `/blog/` | `/en/blog/` |
| `/contact/` | `/en/contact/` |

## Déploiement

`.github/workflows/deploy.yml` construit et publie sur GitHub Pages à chaque push sur `main`, et chaque lundi pour rafraîchir les dépôts.
Une seule fois, dans le dépôt : **Settings → Pages → Source : GitHub Actions**.

## Accessibilité

- Lien d'évitement et navigation clavier ; menu mobile avec focus piégé et fermeture par Échap.
- Avec « réduire les animations », il n'y a ni scroll fluide ni section épinglée, et la scène s'affiche en image fixe.
- Sans WebGL, un orbe en CSS remplace la scène.

## Licence

Tous droits réservés.
