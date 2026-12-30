// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
// import sanity from '@sanity/astro';

// Blog placeholder (sem WordPress) e noindex e nao entra no sitemap.
// Com WORDPRESS_API_URL configurada, /blog e /en/blog voltam ao sitemap.
const wordpressConfigured = Boolean(process.env.WORDPRESS_API_URL);
const isBlogIndex = (page) => /\/(en\/)?blog\/$/.test(page);

// https://astro.build/config
export default defineConfig({
  site: 'https://www.nobrim.com.br',
  integrations: [sitemap({
    filter: (page) =>
      !page.endsWith('/en/404/') &&
      (wordpressConfigured || !isBlogIndex(page)),
  })],
});
