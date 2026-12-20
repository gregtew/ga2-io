import type { APIContext } from 'astro';
import { getNotes, getProjects, getReferencePages, getSecurityEntries } from '../../lib/content';

// The search index: every searchable page as plain text, written to
// dist/search/index.json at build time. public/search/index.php reads it.
// Everything here is already public on the site.

/** Markdown to plain text, good enough for matching and excerpts. */
function plain(md: string): string {
  return md
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/^---[\s\S]*?---/, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^```.*$/gm, ' ')
    .replace(/^\s*(?:[-+]|\d+\.)\s+(?:\[[ x]\]\s+)?/gm, ' ')
    .replace(/[#>*_`|~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

type Doc = { url: string; title: string; description: string; kind: string; date: string; text: string };

const day = (d: Date) => d.toISOString().slice(0, 10);

export async function GET(_context: APIContext) {
  const docs: Doc[] = [];

  for (const e of await getNotes()) {
    docs.push({
      url: `/notes/${e.id}/`,
      title: e.data.title,
      description: e.data.description,
      kind: 'Note',
      date: day(e.data.published),
      text: plain(`${e.data.tags.join(' ')} ${e.body ?? ''}`),
    });
  }
  for (const e of await getProjects()) {
    docs.push({
      url: `/projects/${e.id}/`,
      title: e.data.title,
      description: e.data.description,
      kind: 'Project',
      date: day(e.data.started),
      text: plain(`${e.data.stack.join(' ')} ${e.body ?? ''}`),
    });
  }
  for (const e of await getSecurityEntries()) {
    docs.push({
      url: `/security/${e.id}/`,
      title: e.data.title,
      description: e.data.description,
      kind: 'Security',
      date: day(e.data.published),
      text: plain(e.body ?? ''),
    });
  }

  for (const e of await getReferencePages()) {
    const terms = e.data.terms.map((t) => `${t.term} ${t.definition}`);
    docs.push({
      url: `/reference/${e.id}/`,
      title: e.data.title,
      description: e.data.description,
      kind: 'Reference',
      date: day(e.data.reviewed),
      text: plain([...e.data.tags, ...e.data.tldr, ...terms, e.body ?? ''].join(' ')),
    });
  }

  // Plain Markdown pages in src/pages (Uses, Accessibility, ...).
  const pages = import.meta.glob<{
    frontmatter: { title: string; description?: string; updated?: string | Date };
    rawContent: () => string;
    url: string;
  }>('../*.md', { eager: true });
  for (const page of Object.values(pages)) {
    docs.push({
      url: page.url.endsWith('/') ? page.url : `${page.url}/`,
      title: page.frontmatter.title,
      description: page.frontmatter.description ?? '',
      kind: 'Page',
      date: page.frontmatter.updated ? day(new Date(page.frontmatter.updated)) : '',
      text: plain(page.rawContent()),
    });
  }

  return new Response(JSON.stringify(docs), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
