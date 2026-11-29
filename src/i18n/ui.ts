import { withBase, stripBase } from '../lib/url'

export const languages = { fr: 'Français', en: 'English' } as const
export type Lang = keyof typeof languages
export const defaultLang: Lang = 'fr'

/** Chaque page existe dans les deux langues, avec son propre chemin. */
export const routes = {
  home: { fr: '/', en: '/en/' },
  works: { fr: '/travaux/', en: '/en/works/' },
  about: { fr: '/a-propos/', en: '/en/about/' },
  lab: { fr: '/lab/', en: '/en/lab/' },
  blog: { fr: '/blog/', en: '/en/blog/' },
  contact: { fr: '/contact/', en: '/en/contact/' },
} as const
export type RouteKey = keyof typeof routes

/** Même ordre que le portfolio rebrandé (juin 2026), plus le Lab. */
export const navKeys: RouteKey[] = ['about', 'works', 'lab', 'blog', 'contact']

export const href = (lang: Lang, key: RouteKey) => withBase(routes[key][lang])

/** Retrouve la clé de route d'un chemin (sans la base), si c'en est une. */
export function routeKeyOf(pathname: string): RouteKey | undefined {
  const path = stripBase(pathname)
  return (Object.keys(routes) as RouteKey[]).find((key) =>
    Object.values(routes[key]).includes(path as never),
  )
}

export const langOf = (pathname: string): Lang => (stripBase(pathname).startsWith('/en/') ? 'en' : 'fr')

// Textes du portfolio rebrandé (suarezjoris/Portfolio, juin 2026), attributs data-fr / data-en.
// Les tirets cadratins ont été remplacés par une ponctuation simple, à la demande de Joris.
export const ui = {
  fr: {
    locale: 'fr-FR',
    role: 'Développeur fullstack',
    tagline: 'Je construis le rare, pas le banal.',
    since: 'Depuis 2017 · Lyon, France',
    available: 'Disponible',
    availableLong: 'Disponible · projets sélectionnés',
    status: 'Ouvert à des projets sélectionnés où la clarté et le soin comptent vraiment.',
    nav: { home: 'Accueil', works: 'Works', about: 'À propos', lab: 'Lab', blog: 'Blog', contact: 'Contact' },
    menu: 'Menu',
    close: 'Fermer',
    skip: 'Aller au contenu',
    switchTo: 'English',
    scroll: 'Scroll',
    meta: {
      description:
        'Joris Suarez, développeur fullstack à Lyon depuis 2017. Je construis le rare, pas le banal.',
    },
    about: {
      tag: 'À propos',
      title: 'À propos',
      statement: 'La clarté comme rébellion.',
      short: 'Self-made, discipliné, curieux. Je cherche la clarté et la qualité dans tout ce que je construis.',
      bio: 'Joris Suarez, développeur fullstack basé à Lyon. Je conçois et construis des produits logiciels avec une obsession pour la clarté, le soin et le point de vue. Self-made et discipliné depuis 2017, je crois que l’ingénierie est une discipline de pensée autant qu’un acte créatif. Mon objectif : prouver qu’on peut bâtir l’inhabituel sans permission, à force de goût et de rigueur.',
      facts: [
        { k: 'Depuis', v: '2017' },
        { k: 'Base', v: 'Lyon, France' },
        { k: 'Statut', v: 'Disponible' },
        { k: 'Ce qui me nourrit', v: 'Jeux vidéo · Musique · Philosophie' },
      ],
      portrait: 'Portrait',
      more: 'En savoir plus',
      stack: 'Stack',
      techs: 'technos',
    },
    process: {
      tag: 'Processus',
      title: 'Comment je travaille',
      steps: [
        {
          n: 'I',
          title: 'Interview',
          text: 'Comprendre le besoin réel, au-delà du brief. Poser les bonnes questions avant de coder.',
        },
        {
          n: 'II',
          title: 'Recherche UX',
          text: 'Cartographier les usages, les frictions et les opportunités. Chercher la clarté.',
        },
        {
          n: 'III',
          title: 'Design UI',
          text: 'Traduire la pensée en interface : nette, intentionnelle, durable.',
        },
      ],
    },
    works: {
      tag: 'Works',
      title: 'Works.',
      lede: 'Le projet en cours, les projets phares, puis mes dépôts publics.',
      current: 'Projet en cours',
      featured: 'Projets phares',
      repos: 'Dépôts publics',
      reposLede: 'Une sélection vivante de mes dépôts, mise à jour chaque semaine depuis GitHub. Triée par étoiles puis activité récente.',
      entries: 'entrées',
      all: 'Voir les works',
      profile: 'Voir le profil',
      updated: 'Mis à jour',
      stars: 'étoiles',
      noDescription: 'Pas encore de description.',
    },
    lab: {
      tag: 'Lab',
      title: 'Le Lab.',
      lede: 'Curiosités UI, explorations visuelles, prototypes qui n’avaient nulle part où vivre.',
      explore: 'Explorer',
      demos: 'Démos',
      live: 'Sur ce site',
      archive: 'Archive · portfolio v1',
      open: 'Ouvrir la démo',
    },
    blog: {
      tag: 'Blog',
      title: 'Le Blog.',
      kicker: 'Journal',
      lede: 'Notes sur le craft, la philosophie du code et l’industrie. Voix calme, idées tranchées.',
      short: 'Notes sur le craft, la philosophie du code et l’industrie. Voix calme, idées tranchées.',
      empty: 'Aucun article pour le moment.',
      read: 'Lire →',
      readBlog: 'Lire',
      back: '← Tous les articles',
      minutes: 'min de lecture',
      categories: { tech: 'Technologie', design: 'Design', tutorial: 'Tutoriel', news: 'Actualités' },
    },
    contact: {
      tag: 'Contact',
      kicker: 'Disponible',
      title: 'Parlons de votre projet.',
      lede: 'Pas de formulaire : le contact direct, c’est plus honnête. Choisissez le canal qui vous convient.',
      cta: 'Me contacter',
      location: 'Localisation',
      status: 'Actuellement disponible pour de nouveaux projets',
      reply: 'Réponse sous 48 h · Lyon, France (UTC+1)',
      elsewhere: 'Ailleurs',
    },
    notFound: {
      title: 'Signal perdu.',
      text: 'Cette page n’existe pas, ou plus.',
      back: 'Retour à l’accueil',
    },
    footer: { built: 'Astro · Three.js · GSAP · aucun traceur' },
  },
  en: {
    locale: 'en-US',
    role: 'Fullstack developer',
    tagline: 'I build the rare, not the ordinary.',
    since: 'Since 2017 · Lyon, France',
    available: 'Available',
    availableLong: 'Available · selected projects',
    status: 'Open to selected projects where clarity and craft genuinely matter.',
    nav: { home: 'Home', works: 'Works', about: 'About', lab: 'Lab', blog: 'Blog', contact: 'Contact' },
    menu: 'Menu',
    close: 'Close',
    skip: 'Skip to content',
    switchTo: 'Français',
    scroll: 'Scroll',
    meta: {
      description: 'Joris Suarez, fullstack developer based in Lyon since 2017. I build the rare, not the ordinary.',
    },
    about: {
      tag: 'About',
      title: 'About',
      statement: 'Clarity as rebellion.',
      short: 'Self-made, disciplined, curious. I chase clarity and quality in everything I build.',
      bio: 'Joris Suarez, fullstack developer based in Lyon. I design and build software products with an obsession for clarity, craft and point of view. Self-made and disciplined since 2017, I believe engineering is a thinking discipline as much as a creative act. My goal: prove you can build the uncommon without permission, through taste and rigor.',
      facts: [
        { k: 'Since', v: '2017' },
        { k: 'Based in', v: 'Lyon, France' },
        { k: 'Status', v: 'Available' },
        { k: 'What fuels me', v: 'Video games · Music · Philosophy' },
      ],
      portrait: 'Portrait',
      more: 'Learn more',
      stack: 'Stack',
      techs: 'techs',
    },
    process: {
      tag: 'Process',
      title: 'How I work',
      steps: [
        {
          n: 'I',
          title: 'Interview',
          text: 'Understand the real need beyond the brief. Ask the right questions before writing code.',
        },
        {
          n: 'II',
          title: 'UX Research',
          text: 'Map usage, friction and opportunity. Hunt for clarity.',
        },
        {
          n: 'III',
          title: 'UI Design',
          text: 'Translate thinking into interface: clean, intentional, durable.',
        },
      ],
    },
    works: {
      tag: 'Works',
      title: 'Works.',
      lede: 'What I’m building now, featured projects, then my public repositories.',
      current: 'Currently building',
      featured: 'Featured projects',
      repos: 'Public repos',
      reposLede: 'A living selection of my repositories, refreshed weekly from GitHub. Sorted by stars then recent activity.',
      entries: 'entries',
      all: 'See works',
      profile: 'View profile',
      updated: 'Updated',
      stars: 'stars',
      noDescription: 'No description yet.',
    },
    lab: {
      tag: 'Lab',
      title: 'The Lab.',
      lede: 'UI curiosities, visual explorations, prototypes that had nowhere else to go.',
      explore: 'Explore',
      demos: 'Demos',
      live: 'Live on this site',
      archive: 'Archive · portfolio v1',
      open: 'Open the demo',
    },
    blog: {
      tag: 'Blog',
      title: 'The Blog.',
      kicker: 'Journal',
      lede: 'Notes on craft, the philosophy of code, and the industry. Calm voice, sharp ideas.',
      short: 'Notes on craft, the philosophy of code, and the industry. Calm voice, sharp ideas.',
      empty: 'No posts yet.',
      read: 'Read →',
      readBlog: 'Read',
      back: '← All posts',
      minutes: 'min read',
      categories: { tech: 'Technology', design: 'Design', tutorial: 'Tutorial', news: 'News' },
    },
    contact: {
      tag: 'Contact',
      kicker: 'Available',
      title: 'Let’s talk about your project.',
      lede: 'No form: direct contact is more honest. Pick the channel that suits you.',
      cta: 'Contact me',
      location: 'Location',
      status: 'Currently available for new projects',
      reply: 'Reply within 48h · Lyon, France (UTC+1)',
      elsewhere: 'Elsewhere',
    },
    notFound: {
      title: 'Signal lost.',
      text: 'This page doesn’t exist, or not anymore.',
      back: 'Back to home',
    },
    footer: { built: 'Astro · Three.js · GSAP · no trackers' },
  },
} as const

export type UI = (typeof ui)[Lang]
export const t = (lang: Lang): UI => ui[lang]
