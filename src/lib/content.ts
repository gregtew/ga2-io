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
