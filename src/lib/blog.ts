import { getCollection, type CollectionEntry } from 'astro:content'
import type { Lang } from '../i18n/ui'

export type Post = CollectionEntry<'blog'>

const showDrafts = import.meta.env.DEV || import.meta.env.PUBLIC_SHOW_DRAFTS === '1'

/** Articles d'une langue, du plus récent au plus ancien. */
export async function getPosts(lang: Lang): Promise<Post[]> {
  const posts = await getCollection(
    'blog',
    (post) => post.id.startsWith(`${lang}/`) && (showDrafts || !post.data.draft),
  )
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

/** « fr/mon-article » → « mon-article » */
export const postSlug = (post: Post) => post.id.split('/').slice(1).join('/')

export function readingMinutes(body = '') {
  const words = body.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

export const formatDate = (date: Date, locale: string) =>
  date.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
