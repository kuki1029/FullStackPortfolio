import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://imkunal.ca',
  trailingSlash: 'always',
  integrations: [react(), sitemap()],
  markdown: { shikiConfig: { theme: 'github-dark' } },
  devToolbar: { enabled: false }
})
