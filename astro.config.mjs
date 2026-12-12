// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://ga2.io',
  // Stable, portable URLs: /notes/slug/ with a trailing slash, matching the
  // directory output DreamHost (Apache) and S3 both serve without rewrites.
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // Never inline CSS, so the Content-Security-Policy can forbid inline styles.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // Never inline small assets as data: URIs; keeps CSP img-src tight.
      assetsInlineLimit: 0,
    },
  },
  markdown: {
    // Prism highlights with CSS classes; Shiki would write inline style
    // attributes, which the Content-Security-Policy (style-src 'self') blocks.
    syntaxHighlight: 'prism',
  },
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes('/search/') })],
});
