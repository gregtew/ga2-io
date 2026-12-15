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

export const collections = { notes, projects, security };
