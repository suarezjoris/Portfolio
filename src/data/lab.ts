import type { Lang } from '../i18n/ui'

type Text = Record<Lang, string>

export interface LabItem {
  title: string
  text: Text
  /** Démo jouable : chemin sans la base. */
  demo?: string
}

/** Démos plein écran (les pistes A et B de la refonte). */
export const demos: LabItem[] = [
  {
    title: 'Couches',
    text: {
      fr: 'Typo géante empilée en quatre couleurs et blob 3D en shader, piloté par le scroll.',
      en: 'Giant four-colour stacked type and a shader-driven 3D blob, scroll-controlled.',
    },
    demo: '/lab/couches/',
  },
  {
    title: 'Verre',
    text: {
      fr: 'Un anneau de verre physique (transmission, dispersion) qui réfracte un nom placé derrière lui.',
      en: 'A physical glass ring (transmission, dispersion) refracting a name placed behind it.',
    },
    demo: '/lab/verre/',
  },
]

/** Ce qui tourne sur ce site. */
export const live: LabItem[] = [
  {
    title: 'Orbe de particules',
    text: {
      fr: '18 000 particules sur le GPU : sept anneaux brisés, un cœur de lumière, puis « SJ » au scroll.',
      en: '18,000 GPU particles: seven broken rings, a core of light, then “SJ” on scroll.',
    },
  },
  {
    title: 'Shard',
    text: {
      fr: 'Une ligne de lumière verticale qui ouvre la page et coupe le nom en deux.',
      en: 'A vertical line of light that opens the page and splits the name in two.',
    },
  },
  {
    title: 'Décodage',
    text: {
      fr: 'Les lettres défilent puis se fixent de gauche à droite, comme un signal qui s’accroche.',
      en: 'Letters cycle, then lock from left to right, like a signal locking on.',
    },
  },
]

/** Expériences du portfolio v1 (textes de Joris). */
export const archive: LabItem[] = [
  {
    title: 'Aurora Background',
    text: {
      fr: 'Fond vivant généré via des gradients radiaux superposés. Le mouvement vient de la parallaxe naturelle du scroll.',
      en: 'Living background from layered radial gradients. Movement comes from the natural scroll parallax.',
    },
  },
  {
    title: 'True Glassmorphism',
    text: {
      fr: 'backdrop-filter: blur(40px) saturate(180%). Le verre réel exige un fond coloré. Surface à 4 % d’opacité, bordure 0.5px.',
      en: 'backdrop-filter: blur(40px) saturate(180%). Real glass needs a colored backdrop. 4% opacity surface, 0.5px border.',
    },
  },
  {
    title: 'Spring Physics',
    text: {
      fr: 'Animation basée sur la physique de ressort. cubic-bezier(0.34, 1.56, 0.64, 1) pour un rebond naturel, aucune librairie requise.',
      en: 'Spring physics-based animation. cubic-bezier(0.34, 1.56, 0.64, 1) for natural bounce, no library needed.',
    },
  },
  {
    title: 'Noise Texture',
    text: {
      fr: 'Grain cinématographique via feTurbulence SVG. Zéro image : filtres SVG inline via pseudo-élément CSS.',
      en: 'Cinematic grain via SVG feTurbulence. Zero images: inline SVG filters applied via CSS pseudo-element.',
    },
  },
  {
    title: 'Bento Grid',
    text: {
      fr: 'Grille 12 colonnes avec spans asymétriques. La hiérarchie naît de la géométrie, pas du contenu.',
      en: '12-column grid with asymmetric spans. Hierarchy emerges from geometry, not from content.',
    },
  },
  {
    title: 'Typographie cinétique',
    text: {
      fr: 'Texte en mouvement avec stagger animé. Chaque mot surgit avec un délai calculé : l’animation révèle la hiérarchie.',
      en: 'Text in motion with animated stagger. Each word emerges with a calculated delay: animation reveals hierarchy.',
    },
  },
]
