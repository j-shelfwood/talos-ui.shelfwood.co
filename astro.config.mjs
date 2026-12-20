import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import talosCodeTheme from "./config/talos-code-theme.mjs";
import rehypeDocsSections from "./config/rehype-docs-sections.mjs";

// Wrap every markdown table in a horizontal scroll container, so a wide table
// (nowrap inline code in cells) scrolls inside the column instead of
// stretching the page on a phone. Tables written as JSX inside a <Demo> are
// not markdown elements and are left alone.
function rehypeScrollTables() {
  const visit = (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      visit(child);
      if (child.type === "element" && child.tagName === "table") {
        return {
          type: "element",
          tagName: "div",
          properties: { className: ["docs-table-scroll"] },
          children: [child],
        };
      }
      return child;
    });
  };
  return (tree) => visit(tree);
}

// https://astro.build
// Docs are hand-built (DocsShell.astro + [...slug].astro) using the Talos
// component library itself — no Starlight. MDX support is kept for the two
// component-demo pages.
export default defineConfig({
  site: "https://talos-ui.shelfwood.co",
  // /manifesto is the front door — a memorable URL that resolves to the
  // canonical philosophy doc rather than a duplicate page. trailingSlash
  // defaults to "ignore", so a single key matches both /manifesto and
  // /manifesto/ — defining both collides (two static routes, one output).
  redirects: {
    "/manifesto": "/docs/philosophy/",
    // The bare /docs/ directory has no page of its own; without this nginx
    // answers it with a 403.
    "/docs": "/docs/getting-started/",
  },
  integrations: [mdx(), sitemap()],
  markdown: {
    rehypePlugins: [rehypeScrollTables, rehypeDocsSections],
    // talos theme: every token colour is a var(--talos-code-*) defined in
    // DocsShell, so code tracks the Talos palette. The transformer puts the
    // chamfer engine classes on every fenced <pre>, so code blocks draw their
    // cut like any other talos surface.
    shikiConfig: {
      theme: talosCodeTheme,
      transformers: [
        {
          pre(node) {
            this.addClassToHast(node, "talos-chamfer talos-chamfer--btn");
          },
        },
      ],
    },
  },
});
