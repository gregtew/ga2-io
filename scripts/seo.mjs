// SEO and link check for the built site. Reads dist/ only (no browser, no
// server), so it runs in about a second. Run after `npm run build`.
//
// Per page: one title and description within length, a canonical URL on
// https://ga2.io with a trailing slash, the Open Graph tags, valid JSON-LD,
// lang, and width/height on every image (no layout shift). Across the site:
// unique titles and descriptions, the sitemap and robots.txt agree with the
// pages, and every internal link and #fragment resolves.
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

const SITE = 'https://ga2.io';
const dist = new URL('../dist/', import.meta.url).pathname;
// Google shows about 60 title characters and 155 to 160 description
// characters. Page titles get " · ga2.io" appended, so the limit here is a
// little looser than the 70 in src/content.config.ts.
const LIMITS = { title: [10, 80], description: [50, 160] };

const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? decode(m[1] ?? m[2] ?? m[3]) : undefined;
};
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? [];
const meta = (head, key, value) =>
  tags(head, 'meta')
    .filter((t) => attr(t, key) === value)
    .map((t) => attr(t, 'content'));

// The URL a file in dist/ is served at.
function urlOf(file) {
  const rel = '/' + relative(dist, file).split('\\').join('/');
  return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel;
}

// Does a same-origin path resolve to a file in dist/, the way Apache serves it?
const exists = async (p) => stat(p).then((s) => s, () => null);
async function resolvePath(pathname) {
  const p = join(dist, decodeURIComponent(pathname));
  if (!p.startsWith(dist)) return null;
  const s = await exists(p);
  if (s?.isFile()) return p;
  if (s?.isDirectory()) return (await exists(join(p, 'index.html')))?.isFile() ? join(p, 'index.html') : null;
  return null;
}

const files = await walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html') && !f.includes('/search/template/'));
const pages = new Map(); // url -> { html, ids, noindex, canonical, title, description }

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const url = urlOf(file);
  const head = html.slice(0, html.search(/<\/head>/i));
  const ids = new Set([...html.matchAll(/\sid\s*=\s*"([^"]+)"/gi)].map((m) => decode(m[1])));
  const robots = meta(head, 'name', 'robots').join(',');
  const noindex = /noindex/i.test(robots);
  const page = { file, html, ids, noindex };
  pages.set(url, page);

  const lang = attr(tags(html, 'html')[0] ?? '', 'lang');
  if (!lang) fail(url, '<html> has no lang');

  const titles = [...head.matchAll(/<title>([^<]*)<\/title>/gi)].map((m) => decode(m[1]).trim());
  if (titles.length !== 1) fail(url, `expected one <title>, found ${titles.length}`);
  page.title = titles[0] ?? '';
  const [tMin, tMax] = LIMITS.title;
  if (page.title.length < tMin && page.title !== 'ga2.io') fail(url, `title is ${page.title.length} characters (min ${tMin}): "${page.title}"`);
  if (page.title.length > tMax) fail(url, `title is ${page.title.length} characters (max ${tMax}): "${page.title}"`);

  const descriptions = meta(head, 'name', 'description');
  if (descriptions.length !== 1) fail(url, `expected one meta description, found ${descriptions.length}`);
  page.description = (descriptions[0] ?? '').trim();
  const [dMin, dMax] = LIMITS.description;
  if (page.description.length < dMin || page.description.length > dMax)
    fail(url, `description is ${page.description.length} characters (want ${dMin} to ${dMax})`);

  const canonicals = tags(head, 'link').filter((t) => attr(t, 'rel') === 'canonical').map((t) => attr(t, 'href'));
  // A noindex page may leave the canonical out (the 404 page has no URL of its own).
  if (canonicals.length > 1 || (canonicals.length === 0 && !noindex))
    fail(url, `expected one canonical link, found ${canonicals.length}`);
  page.canonical = canonicals[0];
  if (page.canonical) {
    let c;
    try {
      c = new URL(page.canonical);
    } catch {
      fail(url, `canonical is not an absolute URL: ${page.canonical}`);
    }
    if (c && c.protocol !== 'https:') fail(url, `canonical is not https: ${page.canonical}`);
    if (c && c.origin === SITE && !c.pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(c.pathname))
      fail(url, `canonical has no trailing slash: ${page.canonical}`);
  }

  const ogProps = ['og:title', 'og:description', 'og:image', 'og:type', 'og:site_name'];
  if (page.canonical) ogProps.push('og:url');
  for (const prop of ogProps) {
    const v = meta(head, 'property', prop);
    if (v.length !== 1 || !v[0]) fail(url, `expected one non-empty ${prop}`);
  }
  const ogUrl = meta(head, 'property', 'og:url')[0];
  if (ogUrl && page.canonical && ogUrl !== page.canonical) fail(url, `og:url ${ogUrl} differs from canonical ${page.canonical}`);
  const ogImage = meta(head, 'property', 'og:image')[0];
  const ogImageUrl = URL.parse(ogImage ?? '');
  if (!ogImageUrl || ogImageUrl.origin !== SITE) fail(url, `og:image is not an absolute ${SITE} URL: ${ogImage}`);
  else if (!(await resolvePath(ogImageUrl.pathname))) fail(url, `og:image ${ogImage} is not in dist/`);

  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*"application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1]);
      for (const item of [data].flat()) if (!item['@context'] || !item['@type']) fail(url, 'JSON-LD item without @context or @type');
    } catch (e) {
      fail(url, `JSON-LD does not parse: ${e.message}`);
    }
  }

  for (const img of tags(html, 'img')) {
    if (!attr(img, 'width') || !attr(img, 'height'))
      fail(url, `<img src="${attr(img, 'src')}"> has no width and height (layout shift)`);
  }
}

// Sitewide: unique titles and descriptions among indexable pages.
const indexable = [...pages].filter(([, p]) => !p.noindex);
for (const key of ['title', 'description']) {
  const seen = new Map();
  for (const [url, p] of indexable) {
    if (seen.has(p[key])) fail(url, `same ${key} as ${seen.get(p[key])}: "${p[key]}"`);
    else seen.set(p[key], url);
  }
}

// Sitemap: every indexable, self-canonical page is listed, and nothing else.
const robots = await readFile(join(dist, 'robots.txt'), 'utf8').catch(() => '');
if (!robots.includes(`Sitemap: ${SITE}/sitemap-index.xml`)) fail('/robots.txt', 'does not point at the sitemap index');
if (/^Disallow:\s*\/\s*$/im.test(robots)) fail('/robots.txt', 'disallows the whole site');
const sitemapIndex = await readFile(join(dist, 'sitemap-index.xml'), 'utf8').catch(() => '');
const sitemapUrls = new Set();
for (const [, loc] of sitemapIndex.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const xml = await readFile(join(dist, new URL(loc).pathname), 'utf8').catch(() => {
    fail('/sitemap-index.xml', `lists ${loc}, which is not in dist/`);
    return '';
  });
  for (const [, u] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(u);
}
if (!sitemapUrls.size) fail('/sitemap-index.xml', 'no URLs found');
for (const u of sitemapUrls) {
  const loc = URL.parse(u);
  const p = loc && pages.get(loc.pathname);
  if (!loc || loc.origin !== SITE) fail('sitemap', `${u} is not on ${SITE}`);
  else if (!p) fail('sitemap', `${u} has no page in dist/`);
  else if (p.noindex) fail('sitemap', `${u} is noindex but listed`);
  else if (p.canonical !== u) fail('sitemap', `${u} is listed but its canonical is ${p.canonical}`);
}
for (const [url, p] of indexable) {
  if (url.endsWith('.html')) continue; // 404.html
  if (p.canonical === SITE + url && !sitemapUrls.has(SITE + url)) fail(url, 'indexable page missing from the sitemap');
}

// Links: every same-origin href and src resolves, with a trailing slash on
// page URLs, and every #fragment exists on its target page.
let linkCount = 0;
for (const [url, p] of pages) {
  const refs = [
    ...[...p.html.matchAll(/<(?:a|link)\b[^>]*\shref\s*=\s*"([^"]*)"/gi)].map((m) => m[1]),
    ...[...p.html.matchAll(/<(?:img|source)\b[^>]*\ssrc\s*=\s*"([^"]*)"/gi)].map((m) => m[1]),
  ].map(decode);
  for (const ref of refs) {
    if (!ref) {
      fail(url, 'empty href or src');
      continue;
    }
    if (/^(mailto:|tel:|data:)/i.test(ref)) continue;
    let target;
    try {
      target = new URL(ref, SITE + url);
    } catch {
      fail(url, `bad URL ${ref}`);
      continue;
    }
    if (target.hostname === 'ga2.io' && target.protocol === 'http:') fail(url, `insecure link ${ref}`);
    if (target.origin !== SITE) continue;
    linkCount++;
    if (target.pathname === '/search/') continue; // served by PHP, checked in a11y.mjs
    const file = await resolvePath(target.pathname);
    if (!file) {
      fail(url, `broken link ${ref}`);
      continue;
    }
    if (file.endsWith('index.html') && !target.pathname.endsWith('/')) fail(url, `link ${ref} has no trailing slash (one redirect)`);
    if (target.hash && file.endsWith('.html')) {
      const id = decodeURIComponent(target.hash.slice(1));
      const t = pages.get(urlOf(file));
      if (t && !t.ids.has(id)) fail(url, `link ${ref}: no element with id "${id}"`);
    }
  }
}

if (problems.length) {
  for (const p of problems) console.log(`✗ ${p}`);
  console.error(`\n${problems.length} SEO problem(s) found.`);
  process.exit(1);
}
console.log(`✓ ${pages.size} pages, ${sitemapUrls.size} sitemap URLs, ${linkCount} internal links: all pass.`);
