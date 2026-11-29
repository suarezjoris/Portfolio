import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

// Hébergé sur GitHub Pages : https://suarezjoris.github.io/Portfolio/ (compte suarezjoris)
export default defineConfig({
  site: 'https://suarezjoris.github.io',
  base: '/Portfolio',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { theme: 'vitesse-black' } },
  i18n: {
    defaultLocale: 'fr',
    locales: ['fr', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'fr', locales: { fr: 'fr-FR', en: 'en-US' } },
      filter: (page) => !page.includes('/404'),
    }),
  ],
})
