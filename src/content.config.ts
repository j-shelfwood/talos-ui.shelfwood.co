import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Plain content collection for the hand-built docs (Starlight removed).
// Markdown/MDX bodies live under src/content/docs/**; the [...slug] route
// renders them inside DocsShell.astro.
const docs = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/docs" }),
  schema: z.object({
    title: z.string(),
    navLabel: z.string().optional(),
    description: z.string().optional(),
    /** Custom element tag or CSS block name: the page gets a full-screen sandbox and a Settings reference. */
    workbench: z.string().optional(),
  }),
});

export const collections = { docs };
