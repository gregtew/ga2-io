import { getCollection } from 'astro:content';

const visible = <T extends { data: { draft: boolean } }>(e: T) =>
  import.meta.env.PROD ? !e.data.draft : true;

export async function getNotes() {
  const notes = await getCollection('notes', visible);
  return notes.sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());
}

export async function getProjects() {
  const projects = await getCollection('projects', visible);
  const order = { active: 0, maintained: 1, idea: 2, archived: 3 } as const;
  return projects.sort(
    (a, b) =>
      order[a.data.status] - order[b.data.status] ||
      b.data.started.valueOf() - a.data.started.valueOf(),
  );
}

export async function getSecurityEntries() {
  const entries = await getCollection('security', visible);
  return entries.sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());
}

/** Notes that name this project in their `project` field, oldest first. */
export async function getProjectNotes(projectId: string) {
  const notes = await getNotes();
  return notes.filter((n) => n.data.project?.id === projectId).reverse();
}

export type ReferencePage = Awaited<ReturnType<typeof getReferencePages>>[number];

/**
 * Reference pages, primers first by `order` then title, each followed by its
 * deep dives. A deep dive's id is `<primer id>/<name>`, and the build fails if
 * that primer is missing or is a draft.
 */
export async function getReferencePages() {
  const pages = await getCollection('reference', visible);
  const byOrder = (a: (typeof pages)[number], b: (typeof pages)[number]) =>
    a.data.order - b.data.order || a.data.title.localeCompare(b.data.title);
  const primers = pages.filter((p) => !p.id.includes('/')).sort(byOrder);
  const ids = new Set(primers.map((p) => p.id));
  for (const p of pages) {
    const topic = p.id.split('/')[0];
    if (p.id.split('/').length > 2) throw new Error(`Reference page ${p.id} is nested too deep: use <topic>/<name>.md.`);
    if (!ids.has(topic)) throw new Error(`Reference page ${p.id} has no primer: add src/content/reference/${topic}.md.`);
  }
  return primers.flatMap((primer) => [
    primer,
    ...pages.filter((p) => p.id.startsWith(`${primer.id}/`)).sort(byOrder),
  ]);
}

/** The primer a reference page belongs to (itself, for a primer). */
export const referenceTopic = (id: string) => id.split('/')[0];

/** True for a topic's primer, false for a deep dive. */
export const isPrimer = (id: string) => !id.includes('/');
