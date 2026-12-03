// `updated-at` must be relative to the moment the page is read, so a stale demo
// cannot hard-code it. Elements carry `data-updated-ago="<seconds>"`; this sets
// `updated-at` to that many seconds before now, which (with `stale-after`) turns
// the instrument stale and shows its age caption in `part="age"`.

export function applyUpdatedAgo(root: ParentNode = document): void {
  const now = Date.now();
  for (const el of root.querySelectorAll<HTMLElement>("[data-updated-ago]")) {
    const ago = parseFloat(el.dataset.updatedAgo ?? "");
    if (!Number.isFinite(ago)) continue;
    el.setAttribute("updated-at", new Date(now - ago * 1000).toISOString());
  }
}
