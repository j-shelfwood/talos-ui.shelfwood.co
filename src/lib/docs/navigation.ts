import { getCollection } from "astro:content";
import { chapters } from "./chapters";
export { slugToHref, sandboxHref } from "./chapters";

const remaining = new Map((await getCollection("docs")).map((entry) => [entry.id, entry.data]));
export const docsNav = chapters.map(({ label, slugs }) => ({
  label,
  items: slugs.map((slug) => {
    const page = remaining.get(slug);
    if (!page) throw new Error(`Unknown or duplicate docs entry in ${label}: ${slug}`);
    remaining.delete(slug);
    return { slug, label: page.navLabel ?? page.title };
  }),
}));
if (remaining.size) throw new Error(`Missing docs chapter for ${[...remaining.keys()].join(", ")}`);

/** The nav group of a page and its neighbours in it that pass `keep`, for prev / next. */
export function navNeighbours(slug: string, keep: (slug: string) => boolean = () => true) {
  const group = docsNav.find((g) => g.items.some((i) => i.slug === slug));
  const items = group ? group.items.filter((i) => i.slug === slug || keep(i.slug)) : [];
  const at = items.findIndex((i) => i.slug === slug);
  return {
    group,
    item: items[at],
    prev: at > 0 ? items[at - 1] : null,
    next: at >= 0 && at < items.length - 1 ? items[at + 1] : null,
  };
}
