// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// Front matter the sitemap needs, read straight from the files because
// astro:content isn't available in the config. Maps a page URL to its last
// change date and, if it has one, its external canonical URL.
function pageInfo() {
  const info = new Map();
  /** @param {string} text @param {string} name */
  const field = (text, name) => text.match(new RegExp(`^${name}:\\s*['"]?([^'"\\n]+)`, 'm'))?.[1].trim();
  const sources = [
    ['src/content/notes', '/notes/'],
    ['src/content/projects', '/projects/'],
    ['src/content/security', '/security/'],
    ['src/content/reference', '/reference/'],
    ['src/pages', '/'],
  ];
  for (const [dir, prefix] of sources) {
    // Recursive for reference/<topic>/<page>.md; the separator is a backslash on Windows.
    const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).map((f) => f.replaceAll('\\', '/'));
    for (const file of files.filter((f) => /\.mdx?$/.test(f) && !(dir === 'src/pages' && f.includes('/')))) {
      const front = readFileSync(`${dir}/${file}`, 'utf8').split(/^---$/m)[1] ?? '';
      const date =
        field(front, 'updated') ?? field(front, 'reviewed') ?? field(front, 'published') ?? field(front, 'started');
      info.set(`https://ga2.io${prefix}${file.replace(/\.mdx?$/, '')}/`, {
        lastmod: date ? new Date(date).toISOString() : undefined,
        canonical: field(front, 'canonical'),
      });
    }
  }
  return info;
}
const pages = pageInfo();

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
  integrations: [
    mdx(),
    sitemap({
      // Leave out search, and notes whose canonical home is another site: a
      // sitemap lists only URLs that are their own canonical.
      filter: (page) => !page.includes('/search/') && !pages.get(page)?.canonical,
      // lastmod tells crawlers which entries changed since their last visit.
      serialize: (item) => ({ ...item, lastmod: pages.get(item.url)?.lastmod ?? item.lastmod }),
    }),
  ],
});
