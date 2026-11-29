const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

/** Préfixe un chemin absolu du site avec la base (/Portfolio sur GitHub Pages). */
export const withBase = (path: string) => `${BASE}${path.startsWith('/') ? path : `/${path}`}`

/** Retire la base d'un chemin, pour comparer des routes. */
export const stripBase = (path: string) => (path.startsWith(BASE) ? path.slice(BASE.length) || '/' : path)
