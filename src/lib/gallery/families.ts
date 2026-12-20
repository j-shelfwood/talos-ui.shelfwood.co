/**
 * CSS block families: the blocks of `talos-classes.json` grouped into the
 * component a reader would look for. `.talos-input-group` belongs to
 * `.talos-input` (a longer block under a shorter one), `.talos-steps` to
 * `.talos-step` (the plural is the collection), `lg:col-span-4` to its span
 * utility. `MEMBER_OF` places the blocks that naming alone cannot: a utility
 * under the card that shows it, or the light-DOM styles of a custom element
 * under that element's card.
 */
import classes from "@j_shelfwood/talos-ui/talos-classes.json";

/** Block (or normalised utility stem) → card id it belongs to. */
export const MEMBER_OF: Record<string, string> = {
  "activity-edge": ".glass-panel",
  "interactive-panel": ".glass-panel",
  "ambient-overlay": ".ambient-glow",
  "noise-overlay-subtle": ".ambient-glow",
  "anim-replay": ".cascade-in",
  "bento-stagger": ".cascade-in",
  "talos-reveal": ".cascade-in",
  "col-span": ".talos-grid",
  "row-span": ".talos-grid",
  "talos-row": ".talos-stack",
  "talos-pad": ".talos-stack",
  "talos-muted": ".talos-eyebrow",
  "talos-check-row": ".talos-checkbox",
  "talos-tooltip": ".talos-has-tooltip",
  "talos-scrim": ".talos-drawer",
  "talos-tabpanel": ".talos-tab",
  "talos-page": ".talos-pagination",
  "talos-page-heading": ".talos-page-heading",
  "talos-nav-group": ".talos-sidebar",
  "talos-nav-item": ".talos-sidebar",
  "console-aside": ".talos-console",
  "console-cell": ".talos-console",
  "console-rail": ".talos-console",
  "console-scope": ".talos-console",
  "console-status": ".talos-console",
  "talos-articles": ".talos-article-card",
  "talos-pricing": ".talos-plan",
  "talos-nav-brand": ".talos-navbar",
  "talos-nav-link": ".talos-navbar",
  "talos-nav-text": ".talos-navbar",
  "talos-mk-sr": ".talos-navbar",
  "talos-action": "talos-action",
  "talos-cursor-caption": "talos-cursor-caption",
  "talos-highlight": "talos-highlight",
  "talos-private": "talos-private",
  "talos-bulk-actions": "talos-bulk-actions",
  "talos-filter-toolbar": "talos-filter-toolbar",
  "talos-reorder-list": "talos-reorder-list",
};

interface Block {
  name: string;
  modifiers: string[];
}

export const blocks: Block[] = (classes as { modules: { blocks: Block[] }[] }).modules.flatMap((m) => m.blocks);
const names = new Set(blocks.map((b) => b.name));

/** `lg:col-span-4` → `col-span`: responsive prefix and numeric step dropped. */
const stem = (name: string) => name.replace(/^[a-z]{2}:/, "").replace(/-(\d+|full)$/, "");

/** The shortest block this one extends (`talos-input-group` → `talos-input`), or the plural's singular. */
function root(name: string): string {
  if (name.endsWith("s") && names.has(name.slice(0, -1))) return root(name.slice(0, -1));
  let r = name;
  for (const other of names) if (other !== name && name.startsWith(`${other}-`) && other.length < r.length) r = other;
  return r;
}

/** Card id of one block: an element card, or `.<family root>`. */
export function cardOf(block: string): string {
  const s = stem(block);
  return MEMBER_OF[block] ?? MEMBER_OF[s] ?? MEMBER_OF[root(s)] ?? `.${root(s)}`;
}

/** Every block family: card id → its blocks, the family's own block first. */
export function blockFamilies(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const b of blocks) {
    const id = cardOf(b.name);
    if (!id.startsWith(".")) continue;
    const list = out.get(id) ?? [];
    if (b.name === id.slice(1)) list.unshift(b.name);
    else list.push(b.name);
    out.set(id, list);
  }
  return out;
}
