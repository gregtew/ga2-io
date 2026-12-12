import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNotes } from '../../lib/content';
import { SITE } from '../../site';

export async function GET(context: APIContext) {
  const notes = await getNotes();
  return rss({
    title: 'ga2.io Notes',
    description: SITE.description,
    site: context.site!,
    trailingSlash: true,
    items: notes.map((note) => ({
      title: note.data.title,
      description: note.data.description,
      pubDate: note.data.published,
      link: `/notes/${note.id}/`,
      categories: note.data.tags,
    })),
    customData: '<language>en-us</language>',
  });
}
