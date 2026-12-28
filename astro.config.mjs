import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://home.kaliolab.com',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [sitemap()],
  redirects: {
    '/guides/pantry-organizers/': '/guides/pantry-bins-by-shelf-depth/',
    '/guides/grow-lights/': '/guides/grow-lights-for-apartments/',
    '/guides/balcony-gardening/': '/guides/railing-planters/',
  },
});
