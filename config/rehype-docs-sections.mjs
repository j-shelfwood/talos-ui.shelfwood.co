/**
 * Regroups a docs body so docs-sections.css can lay it across the whole viewport
 * instead of one centred text column.
 *
 * Every `h2` opens a `section.docs-section`; content before the first `h2` is
 * the lead section. Inside a section, text (paragraphs, lists, `h3`) and
 * artifacts (live demos and other MDX components, code blocks, tables) pair up
 * as `div.docs-pair` > `div.docs-pair__text` + `div.docs-pair__media`. An
 * `h3` opens a pair. Text that follows an artifact explains it and joins the
 * same pair's text column, unless another artifact follows that text, which
 * the text then introduces in a pair of its own. A pair whose text is only
 * a heading, or whose artifact is a wide one (the states gallery), stacks
 * instead of splitting the row (`docs-pair--stack`). A section holding an
 * artifact is marked `docs-section--wide` (it spans the row; its pairs sit
 * side by side when there is room), and its consecutive text-only pairs are
 * wrapped in one `div.docs-flow`. Consecutive text-only sections are wrapped
 * in a `div.docs-flow` too: docs-sections.css flows each into reading-width columns
 * across the row, at most as many as its text fills (`--flow-cols`).
 * Two or more consecutive short sections whose only artifacts are tables (and
 * code) share a `div.docs-tiles` grid, unless one is much taller than the
 * rest; a lone one stays a wide section, its text beside its table. Empty MDX expressions (`{/* comments *\/}`) are
 * dropped. A `<style>` or `<script>` renders nothing, so it takes no part in
 * pairing: it moves to the end of its section.
 * MDX import/export nodes stay at the root, where MDX expects them.
 */
const ESM = new Set(["mdxjsEsm"]);
const TEXT_TAGS = new Set(["p", "ul", "ol", "dl", "blockquote", "h4", "h5", "h6", "hr"]);

const isBlank = (n) => n.type === "text" && !n.value.trim();
const isEmptyExpression = (n) =>
  n.type === "mdxFlowExpression" && !n.value.replace(/\/\*[\s\S]*?\*\//g, "").trim();
const INERT_TAGS = new Set(["style", "script"]);
const isInert = (n) =>
  INERT_TAGS.has(n.tagName ?? n.name) || (n.type === "raw" && /^\s*<(style|script)\b/i.test(n.value));
const isHeading = (n) => n.type === "element" && n.tagName === "h3";
const isText = (n) => n.type === "comment" || (n.type === "element" && TEXT_TAGS.has(n.tagName));
const hasClass = (n, c) => n.properties?.className?.includes(c);
const isTable = (n) => hasClass(n, "docs-table-scroll");
const isCode = (n) => n.type === "element" && n.tagName === "pre";
const el = (tagName, className, children = []) => ({ type: "element", tagName, properties: { className }, children });
const textLength = (n) => (n.type === "text" ? n.value.trim().length : (n.children ?? []).reduce((sum, c) => sum + textLength(c), 0));

/** Characters one flow column holds before the next column is worth opening. */
const COLUMN_CHARS = 450;

/**
 * A `div.docs-flow` capped at as many columns as its text fills (set once its
 * children are in). Inside a wide section each sub-section (`h3` and its
 * text) earns a column of its own, so two short ones sit side by side
 * instead of stacking in one column beside an empty row; when they are at
 * least as many as the columns their text fills, none splits across two
 * (`docs-flow--units`).
 */
const capColumns = (flow, units = 0) => {
  const fill = Math.floor(textLength(flow) / COLUMN_CHARS);
  const cols = Math.max(1, Math.min(4, units > 1 ? units : fill));
  flow.properties.style = `--flow-cols: ${cols}`;
  if (units > 1) flow.properties.className.push("docs-flow--units");
  return flow;
};

/** The column count capColumns gave a flow, or 0 for any other node. */
const flowCols = (n) => (hasClass(n, "docs-flow") ? Number(n.properties.style.match(/\d+/)[0]) : 0);

/** A flow of at most this many columns is short: it sits beside an artifact rather than alone in the row. */
const BESIDE_COLS = 2;

/** Artifacts that need the full row: no text run sits beside a block holding one. */
const ROW_ARTIFACTS = new Set(["StatesGallery", "Variants"]);
const holdsRowArtifact = (n) => ROW_ARTIFACTS.has(n.name) || hasClass(n, "docs-pair--stack") || (n.children ?? []).some(holdsRowArtifact);

/**
 * A block a short text run may sit beside: a pair that holds an artifact, or
 * a section that does, unless it holds one that needs the full row.
 */
const holdsArtifact = (n) =>
  !!n &&
  ((hasClass(n, "docs-pair") && n.children.some((c) => hasClass(c, "docs-pair__media"))) || hasClass(n, "docs-section--wide")) &&
  !holdsRowArtifact(n);

/**
 * Puts each short flow (one or two columns of text) beside the artifact
 * block after it, or, with none after it, the one before it, in a
 * `div.docs-beside`. Alone it would fill a third of a wide row; beside an
 * artifact the row is full. docs-sections.css sets them side by side only where the
 * artifact keeps room (`docs-beside--<cols>`), and stacks them otherwise.
 */
function besides(list) {
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const n = list[i];
    const cols = flowCols(n);
    if (cols && cols <= BESIDE_COLS && holdsArtifact(list[i + 1])) out.push(beside(n, list[++i], cols, false));
    else if (cols && cols <= BESIDE_COLS && holdsArtifact(out.at(-1))) out.push(beside(n, out.pop(), cols, true));
    else out.push(n);
  }
  return out;
}

/**
 * Whether the flow sits beside only the pair's text, with the pair's code
 * spanning the row under both, rather than beside the whole pair: where the
 * pair's text holds at least as much as the flow, in two or more blocks it can
 * set in two columns, so the two texts fill the row together and the code, as
 * wide as the row, follows. A demo keeps its own width, so a pair with one
 * never splits; nor does one that `explains`, whose text keeps one column.
 */
function splits(flow, pair) {
  const [text, media] = pair.children;
  if (!hasClass(text, "docs-pair__text") || !media || hasClass(pair, "docs-pair--explains")) return false;
  const blocks = text.children.filter((n) => !isHeading(n)).length;
  return media.children.every(isCode) && blocks >= 2 && textLength(text) >= textLength(flow);
}

/**
 * One `div.docs-beside`: the flow and the artifact block in source order, the
 * artifact in a query container. A one-column flow before a pair it
 * `splits` is `docs-beside--split`.
 */
function beside(flow, block, cols, after) {
  const rest = el("div", ["docs-beside__rest"], [block]);
  const split = cols === 1 && !after && hasClass(block, "docs-pair") && splits(flow, block);
  const classes = ["docs-beside", `docs-beside--${cols}`, ...(after ? ["docs-beside--after"] : []), ...(split ? ["docs-beside--split"] : [])];
  return el("div", classes, after ? [rest, flow] : [flow, rest]);
}

/** Artifacts too wide to share a row with text, whatever text sits beside them. */
const WIDE_ARTIFACTS = new Set(["StatesGallery"]);
const isWideArtifact = (n) => WIDE_ARTIFACTS.has(n.name);

/**
 * A pair stacks (text above, artifact across the full row) when its text is
 * only a heading, which would hold a whole column for one line, or when its
 * artifact is one of the wide ones.
 */
const stacks = (p) => p.text.every(isHeading) || p.media.some(isWideArtifact);

function section(heading) {
  const s = el("section", ["docs-section"], heading ? [heading] : []);
  if (!heading) s.properties.className.push("docs-section--lead");
  return s;
}

/** Splits nodes into runs of one kind: an `h3` alone, text, or artifacts. */
function runs(nodes) {
  const out = [];
  for (const node of nodes) {
    const kind = isHeading(node) ? "heading" : isText(node) ? "text" : "media";
    const last = out.at(-1);
    if (last && last.kind === kind && kind !== "heading") last.nodes.push(node);
    else out.push({ kind, nodes: [node] });
  }
  return out;
}

/** A paragraph ending in a colon introduces the artifact after it. */
const introduces = (n) => n.type === "element" && n.tagName === "p" && /:\s*$/.test(plainText(n));
const plainText = (n) => (n.type === "text" ? n.value : (n.children ?? []).map(plainText).join(""));

/**
 * Splits one section's nodes into text/media pairs and returns them. A pair
 * whose text ends in a colon lead-in to its artifact `leads`: the artifact
 * sits level with the end of the text. One whose text then goes on to explain
 * the artifact after the fact `explains`: the lead-in must stay right above it.
 */
function pairs(nodes) {
  const out = [];
  let text = null;
  let media = null;
  const open = () => {
    out.push({ text: (text = []), media: (media = []) });
  };
  const all = runs(nodes);
  all.forEach((run, i) => {
    if (run.kind === "heading") open();
    else if (!out.length) open();
    else if (run.kind === "text" && media.length && (all[i + 1]?.kind === "media" || media.some(isWideArtifact))) open();
    const pair = out.at(-1);
    if (run.kind === "media" && !media.length) pair.leads = text.length > 0 && introduces(text.at(-1));
    if (run.kind === "text" && pair.leads) [pair.leads, pair.explains] = [false, true];
    (run.kind === "media" ? media : text).push(...run.nodes);
  });
  return out;
}

/**
 * Characters (headings, text, table cells and code) a table section holds at
 * most to tile, or to sit in half a row beside the reference Settings table.
 * A longer one (a usage guide with code beside its table) spans the row.
 */
const TILE_CHARS = 2 * COLUMN_CHARS;

/** A tile outweighing its share of a newspaper column by more than this spans the row instead. */
const TILE_RATIO = 1.5;

/**
 * Splits a run of table sections where one is much taller than the others:
 * beside it the shorter tiles would leave half the row empty. That section
 * spans the row, and is not a table tile (docs-sections.css would set it in
 * half a row beside a short Settings table); the runs before and after it
 * tile on their own.
 */
function tileRuns(run) {
  if (run.length < 2) return run;
  const weights = run.map(textLength);
  const tallest = weights.indexOf(Math.max(...weights));
  const share = (weights.reduce((a, b) => a + b, 0) - weights[tallest]) / (Math.min(3, run.length) - 1);
  if (weights[tallest] <= TILE_RATIO * share) {
    const tiles = el("div", ["docs-tiles"], run);
    tiles.properties.style = `--tile-cols: ${Math.min(3, run.length)}`;
    return [tiles];
  }
  const tall = run[tallest];
  tall.properties.className = tall.properties.className.filter((c) => c !== "docs-section--table");
  return [...tileRuns(run.slice(0, tallest)), tall, ...tileRuns(run.slice(tallest + 1))];
}

/** Fills a section with its pairs; consecutive text-only pairs of a wide section share one flow. */
function fill(target, nodes) {
  const inert = nodes.filter(isInert);
  const list = pairs(nodes.filter((n) => !isInert(n)));
  const wide = list.some((p) => p.media.length);
  if (wide) target.properties.className.push("docs-section--wide");
  const media = list.flatMap((p) => p.media);
  if (media.some(isTable) && media.every((n) => isTable(n) || isCode(n)) && textLength({ children: nodes }) <= TILE_CHARS) {
    target.properties.className.push("docs-section--table");
  }
  let flow = null;
  for (const p of list) {
    const pair = el("div", ["docs-pair"]);
    if (p.text.length && p.media.length && stacks(p)) pair.properties.className.push("docs-pair--stack");
    if (p.leads) pair.properties.className.push("docs-pair--leads");
    if (p.explains) pair.properties.className.push("docs-pair--explains");
    if (p.text.length) pair.children.push(el("div", ["docs-pair__text"], p.text));
    if (p.media.length) pair.children.push(el("div", ["docs-pair__media"], p.media));
    if (wide && !p.media.length) {
      if (!flow) target.children.push((flow = el("div", ["docs-flow"])));
      flow.children.push(pair);
    } else {
      flow = null;
      target.children.push(pair);
    }
  }
  target.children.filter((c) => hasClass(c, "docs-flow")).forEach((f) => capColumns(f, f.children.length));
  target.children = besides(target.children);
  target.children.push(...inert);
}

/**
 * Wraps each run of consecutive text-only sections in one `div.docs-flow`,
 * and each run of sections whose only artifacts are tables in one
 * `div.docs-tiles`, so narrow reference tables sit side by side.
 */
function flowSections(sections) {
  const out = [];
  let group = null;
  for (const s of sections) {
    const kind = !hasClass(s, "docs-section--wide") ? "docs-flow" : hasClass(s, "docs-section--table") ? "docs-tiles" : null;
    if (!kind) {
      group = null;
      out.push(s);
    } else {
      if (!hasClass(group ?? {}, kind)) out.push((group = el("div", [kind])));
      group.children.push(s);
    }
  }
  return besides(
    out.flatMap((s) => {
      if (hasClass(s, "docs-flow")) return capColumns(s, s.children.length);
      if (hasClass(s, "docs-tiles")) return tileRuns(s.children);
      return s;
    }),
  );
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
      else if (isBlank(node) || isEmptyExpression(node)) continue;
      else if (node.type === "element" && node.tagName === "h2") {
        flush();
        current = section(node);
      } else {
        current ??= section(null);
        pending.push(node);
      }
    }
    flush();
    tree.children = [...esm, ...flowSections(sections)];
  };
}
