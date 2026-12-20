import type { CollectionEntry } from "astro:content";
import type { Card } from "./catalog";
import { sandboxHref, slugToHref } from "@lib/docs/chapters";
import { isElement } from "@lib/sandbox/schema";

/**
 * The docs page of a card: the page its category entry names, else a
 * `workbench` match, then a page named after it that mentions it, then the
 * page that mentions it most. A card no page covers fails the build.
 */
function docsPage(card: Card, docs: CollectionEntry<"docs">[]): string {
  if (card.docs) {
    if (!docs.some((d) => d.id === card.docs))
      throw new Error(`gallery: ${card.id} names docs/${card.docs}, which does not exist`);
    return card.docs;
  }
  const short = card.name.replace(/^talos-/, "");
  const mention = card.kind === "element" ? `<${card.name}` : card.name;
  const word = new RegExp(`(?<![\\w-])${mention.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])(?!-(?!-))`, "g");
  const bench = card.kind === "block" && isElement(card.name) ? card.id : card.name;
  let best: { id: string; score: number } | undefined;
  for (const d of docs) {
    const base = d.id.split("/").pop()!;
    const mentions = d.body?.match(word)?.length ?? 0;
    const named = d.data.workbench === bench ? 4 : base === short || base === `${short}s` ? 1 : 0;
    const score = named ? 1000 * (named + (mentions ? 2 : 0)) : mentions;
    if (score && (!best || score > best.score)) best = { id: d.id, score };
  }
  if (!best) throw new Error(`gallery: no docs page for ${card.id} (name one with \`docs\` in its category entry)`);
  return best.id;
}
export function galleryLinks(cards: Card[], docs: CollectionEntry<"docs">[]) {
  const benches = new Set(docs.filter((d) => d.data.workbench).map((d) => d.id));
  return new Map(
    cards.map((c) => {
      const page = docsPage(c, docs);
      return [c.id, benches.has(page) ? sandboxHref(page) : slugToHref(page)];
    }),
  );
}
