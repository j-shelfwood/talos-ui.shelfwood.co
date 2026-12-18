/**
 * Regroups a docs body so DocsShell can lay it across the whole viewport
 * instead of one centred text column.
 *
 * Every `h2` opens a `section.docs-section`; content before the first `h2` is
 * the lead section. Inside a section, runs of text (paragraphs, lists, `h3`)
 * and runs of artifacts (live demos and other MDX components, code blocks,
 * tables) pair up as `div.docs-pair` > `div.docs-pair__text` +
 * `div.docs-pair__media`, in source order: a text node after an artifact, or
 * any `h3`, opens the next pair. A section holding an artifact is marked
 * `docs-section--wide` (it spans the row; its pairs sit side by side when
 * there is room); a text-only section is one tile of the section grid.
 * MDX import/export nodes stay at the root, where MDX expects them.
 */
const ESM = new Set(["mdxjsEsm"]);
const TEXT_TAGS = new Set(["p", "ul", "ol", "dl", "blockquote", "h3", "h4", "h5", "h6", "hr"]);

const isBlank = (n) => n.type === "text" && !n.value.trim();
const isText = (n) => n.type === "element" && TEXT_TAGS.has(n.tagName);
const el = (tagName, className, children = []) => ({ type: "element", tagName, properties: { className }, children });

function section(heading) {
  const s = el("section", ["docs-section"], heading ? [heading] : []);
  if (!heading) s.properties.className.push("docs-section--lead");
  return s;
}

/** Splits one section's nodes into text/media pairs and appends them. */
function fill(target, nodes) {
  let pair = null;
  let text = null;
  let media = null;
  for (const node of nodes) {
    const textual = isText(node) || node.type === "comment";
    const opens = !pair || (textual && media) || (node.type === "element" && node.tagName === "h3");
    if (opens) {
      pair = el("div", ["docs-pair"]);
      text = media = null;
      target.children.push(pair);
    }
    if (textual) {
      if (!text) pair.children.push((text = el("div", ["docs-pair__text"])));
      text.children.push(node);
    } else {
      if (!media) pair.children.push((media = el("div", ["docs-pair__media"])));
      media.children.push(node);
      target.properties.className.includes("docs-section--wide") || target.properties.className.push("docs-section--wide");
    }
  }
}

export default function rehypeDocsSections() {
  return (tree) => {
    const esm = [];
    const sections = [];
    let current = null;
    let pending = [];
    const flush = () => {
      if (current && (pending.length || current.children.length)) {
        fill(current, pending);
        if (current.children.length) sections.push(current);
      }
      pending = [];
    };
    for (const node of tree.children) {
      if (ESM.has(node.type)) esm.push(node);
      else if (isBlank(node)) continue;
      else if (node.type === "element" && node.tagName === "h2") {
        flush();
        current = section(node);
      } else {
        current ??= section(null);
        pending.push(node);
      }
    }
    flush();
    tree.children = [...esm, ...sections];
  };
}
