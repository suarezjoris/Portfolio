import snapshot from '../data/github-snapshot.json'
import { site } from '../data/site'

export interface Repo {
  name: string
  description: string | null
  language: string | null
  url: string
  stars: number
  pushedAt: string
}

interface ApiRepo {
  name: string
  description: string | null
  language: string | null
  html_url: string
  stargazers_count: number
  pushed_at: string
  fork: boolean
  archived: boolean
}

let cache: Promise<Repo[]> | null = null

/**
 * Dépôts publics (hors forks), récupérés UNE fois au build : aucune requête vers GitHub
 * depuis le navigateur des visiteurs. Sans réseau, on retombe sur l'instantané versionné.
 * GITHUB_OFFLINE=1 force l'instantané.
 */
export function getRepos(): Promise<Repo[]> {
  cache ??= load()
  return cache
}

async function load(): Promise<Repo[]> {
  if (process.env.GITHUB_OFFLINE !== '1') {
    try {
      const res = await fetch(`https://api.github.com/users/${site.githubUser}/repos?per_page=100&sort=pushed`, {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-build' },
        signal: AbortSignal.timeout(8000),
      })
      if (res.ok) return normalize((await res.json()) as ApiRepo[])
      console.warn(`[github] HTTP ${res.status}, instantané utilisé`)
    } catch (error) {
      console.warn(`[github] ${(error as Error).message}, instantané utilisé`)
    }
  }
  return normalize(snapshot as ApiRepo[])
}

/** Comme sur le portfolio rebrandé : par étoiles, puis activité récente. */
function normalize(list: ApiRepo[]): Repo[] {
  return list
    .filter((r) => !r.fork && !r.archived && r.name !== 'Portfolio')
    .sort((a, b) => b.stargazers_count - a.stargazers_count || b.pushed_at.localeCompare(a.pushed_at))
    .map((r) => ({
      name: r.name,
      description: r.description,
      language: r.language,
      url: r.html_url,
      stars: r.stargazers_count,
      pushedAt: r.pushed_at,
    }))
}

/** « Reach_the_project » → « Reach the project » */
export const prettyName = (name: string) => name.replace(/[_-]+/g, ' ')
