import { defineCollection, reference } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().max(160),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    kind: z.enum(['build-log', 'write-up', 'ctf', 'review', 'til']),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    // For a post excerpted elsewhere (e.g. the Magic Beard Creative Journal),
    // the copy there points its rel=canonical here. Set this only if the
    // canonical home of this post is somewhere else.
    canonical: z.url().optional(),
    // The project this note belongs to, by its file name in src/content/projects.
    // The project page lists the note, and the build fails if the project is missing.
    project: reference('projects').optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().max(160),
    status: z.enum(['active', 'maintained', 'archived', 'idea']),
    started: z.coerce.date(),
    stack: z.array(z.string()).min(1),
    repo: z.url().optional(),
    demo: z.url().optional(),
    featured: z.boolean().default(false),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

const security = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/security' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().max(160),
    published: z.coerce.date(),
    // Write-ups go live only after the vendor fixed the issue or the stated
    // disclosure window passed. The build refuses a write-up without this.
    disclosure: z.object({
      vendorNotified: z.coerce.date(),
      fixedOrWindowPassed: z.coerce.date(),
      cve: z.string().optional(),
    }).optional(),
    kind: z.enum(['research', 'lab', 'policy']),
    draft: z.boolean().default(false),
  }).refine((d) => d.kind !== 'research' || d.disclosure, {
    message: 'Research write-ups need disclosure dates (vendorNotified, fixedOrWindowPassed).',
  }),
});

// Evergreen cheat sheets, grouped by topic. A file at the top level
// (reference/email.md) is a topic's primer and its hub; a file in a folder
// (reference/email/security.md) is a deep dive under the primer of that name.
// Unlike notes, these are revised in place, so they carry a review date
// instead of a publish date.
const referencePages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/reference' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().max(160),
    // When the page was last checked against the current state of things.
    reviewed: z.coerce.date(),
    // The TL;DR box at the top: two to five one-line takeaways.
    tldr: z.array(z.string()).min(2).max(5),
    // Key terms, shown as a definition list under the TL;DR.
    terms: z.array(z.object({ term: z.string(), definition: z.string() })).default([]),
    // Pages to read first. A deep dive with none points at its topic's primer.
    buildsOn: z.array(reference('reference')).default([]),
    // Pages on other topics worth reading next.
    related: z.array(reference('reference')).default([]),
    // Sort order among the primers, or among a primer's deep dives.
    order: z.number().int().default(0),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { notes, projects, security, reference: referencePages };
