import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://kanm1109.github.io',
  base: '/Chewehome',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [sitemap()],
  redirects: {
    '/guides/pantry-organizers/': '/Chewehome/guides/pantry-bins-by-shelf-depth/',
    '/guides/grow-lights/': '/Chewehome/guides/grow-lights-for-apartments/',
  },
});
