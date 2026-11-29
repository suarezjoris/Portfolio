import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

/**
 * Articles du blog : src/content/blog/<langue>/<slug>.md
 * Un article `draft: true` n'est publié qu'en dev (ou avec PUBLIC_SHOW_DRAFTS=1).
 */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    category: z.enum(['tech', 'design', 'tutorial', 'news']),
    draft: z.boolean().default(false),
  }),
})

export const collections = { blog }
