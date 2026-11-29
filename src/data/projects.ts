import type { Lang } from '../i18n/ui'

export interface Project {
  name: string
  what: Record<Lang, string>
  tech: string
  year: string
  /** false = jamais affiché sur le site (à décider par Joris). */
  public: boolean
  href?: string
}

export interface CurrentProject {
  name: string
  text: Record<Lang, string>
  tags: string[]
}

/** « Projet en cours » du portfolio rebrandé. */
export const current: CurrentProject = {
  name: 'Horizon',
  text: {
    fr: 'Une plateforme pensée pour ceux qui cherchent l’inhabituel : interface nette, architecture solide, point de vue assumé.',
    en: 'A platform built for those who seek the uncommon: clean interface, solid architecture, a real point of view.',
  },
  tags: ['React', 'Next.js', 'PostgreSQL', 'Design System'],
}

// Projets phares. Textes courts à relire par Joris avant la mise en ligne.
export const projects: Project[] = [
  {
    name: 'Kindance',
    what: { fr: 'Jeu de danse full body sur Kinect', en: 'Full-body dance game on Kinect' },
    tech: 'Kinect · Jeu',
    year: '2026',
    public: true,
  },
  {
    name: 'Armilla',
    what: {
      fr: 'Suite IA locale : Hiram (code) et Ophan (images)',
      en: 'Local AI suite: Hiram (code) and Ophan (images)',
    },
    tech: 'Rust · Tauri',
    year: '2026',
    public: true,
  },
  {
    name: 'Shadow-S',
    what: { fr: 'Pilote Linux de l’écran d’un clavier', en: 'Linux driver for a keyboard screen' },
    tech: 'Linux · GTK4',
    year: '2026',
    public: true,
  },
  {
    // Masqué par défaut : produit commercial en pré-vente, risque de propriété intellectuelle
    // (art. L113-9 du CPI) à vérifier avant de le montrer publiquement.
    name: 'DiagPC',
    what: { fr: 'Diagnostic PC pour boutiques', en: 'PC diagnostics for repair shops' },
    tech: 'C# · Linux',
    year: '2026',
    public: false,
  },
]

export const publicProjects = projects.filter((p) => p.public)
