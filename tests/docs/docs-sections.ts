/**
 * Pins how rehype-docs-sections groups a docs body: which nodes pair up,
 * which flow as text and which tile. Runs on synthetic hast trees, no browser.
 *   bun tests/docs/docs-sections.ts
 */
import assert from "node:assert/strict";
import rehypeDocsSections from "../../config/rehype-docs-sections.mjs";

type Node = { type: string; tagName?: string; name?: string; value?: string; properties?: any; children?: Node[] };
const h = (tagName: string, text = tagName, className?: string[]): Node => ({
  type: "element", tagName, properties: className ? { className } : {}, children: [{ type: "text", value: text }],
});
const demo = (): Node => ({ type: "element", tagName: "div", properties: { className: ["talos-demo"] }, children: [] });
const table = (): Node => ({ type: "element", tagName: "div", properties: { className: ["docs-table-scroll"] }, children: [h("table")] });
const style = (): Node => ({ type: "mdxJsxFlowElement", name: "style", children: [] });
const gallery = (): Node => ({ type: "mdxJsxFlowElement", name: "StatesGallery", children: [] });
const comment = (): Node => ({ type: "mdxFlowExpression", value: "/* note */" });
const pre = (): Node => ({ type: "element", tagName: "pre", properties: {}, children: [] });

/** Runs the plugin and prints the tree as `class[children]`, text as its value. */
function shape(children: Node[]): string {
  const tree = { type: "root", children };
  rehypeDocsSections()(tree);
  const show = (n: Node): string => {
    const cls = n.properties?.className?.join(".");
    if (n.type === "text") return n.value!;
    const cols = cls?.startsWith("docs-flow") && n.properties.style ? `(${n.properties.style.match(/\d+/)[0]})` : "";
    if (cls?.startsWith("docs-")) return `${cls}${cols}[${n.children!.map(show).join(" ")}]`;
    return n.tagName ?? n.name ?? n.type;
  };
  return tree.children.map(show).join(" ");
}

const cases: [string, Node[], string][] = [
  [
    "an h3, its demo and the explanation after it share one pair",
    [h("h2", "S"), h("h3", "H"), demo(), h("p", "why")],
    "docs-section.docs-section--wide[h2 docs-pair[docs-pair__text[h3 p] docs-pair__media[div]]]",
  ],
  [
    "text followed by another artifact introduces it in a pair of its own",
    [h("h2", "S"), h("p", "a"), demo(), h("p", "b"), demo(), h("p", "c")],
    "docs-section.docs-section--wide[h2 docs-pair[docs-pair__text[p] docs-pair__media[div]] docs-pair[docs-pair__text[p p] docs-pair__media[div]]]",
  ],
  [
    "a style after the explanation does not split it from its artifact; a lone table section is not tiled",
    [h("h2", "S"), table(), h("p", "why"), style()],
    "docs-section.docs-section--wide.docs-section--table[h2 docs-pair[docs-pair__text[p] docs-pair__media[docs-table-scroll[table]]] style]",
  ],
  [
    "an empty MDX comment leaves no box and the lead stays text",
    [comment(), h("p", "lead"), h("h2", "S"), h("p", "x")],
    "docs-flow.docs-flow--units(2)[docs-section.docs-section--lead[docs-pair[docs-pair__text[p]]] docs-section[h2 docs-pair[docs-pair__text[p]]]]",
  ],
  [
    "a run of text-only sections never splits one: a column each, up to four, so every column opens on a heading",
    [h("h2", "A"), h("p", "x".repeat(1500)), h("h2", "B"), h("p", "b"), h("h2", "C"), h("p", "c"), h("h2", "D"), h("p", "d"), h("h2", "E"), h("p", "e")],
    "docs-flow.docs-flow--units(4)[docs-section[h2 docs-pair[docs-pair__text[p]]] docs-section[h2 docs-pair[docs-pair__text[p]]] docs-section[h2 docs-pair[docs-pair__text[p]]] docs-section[h2 docs-pair[docs-pair__text[p]]] docs-section[h2 docs-pair[docs-pair__text[p]]]]",
  ],
  [
    "a short lead sits beside the demo section after it",
    [h("p", "lead"), h("h2", "S"), demo()],
    "docs-beside.docs-beside--1[docs-flow(1)[docs-section.docs-section--lead[docs-pair[docs-pair__text[p]]]] docs-beside__rest[docs-section.docs-section--wide[h2 docs-pair[docs-pair__media[div]]]]]",
  ],
  [
    "a short intro inside a section sits beside the next demo pair, whole: a demo keeps its width, so it never splits",
    [h("h2", "S"), h("p", "intro"), h("p", "more"), h("h3", "A"), h("p", "a"), demo()],
    "docs-section.docs-section--wide[h2 docs-beside.docs-beside--1[docs-flow(1)[docs-pair[docs-pair__text[p p]]] docs-beside__rest[docs-pair[docs-pair__text[h3 p] docs-pair__media[div]]]]]",
  ],
  [
    "a short text run with no artifact after it sits beside the one before it",
    [h("h2", "S"), h("h3", "A"), h("p", "a"), demo(), h("h3", "B"), h("p", "b"), h("h3", "C"), h("p", "c")],
    "docs-section.docs-section--wide[h2 docs-beside.docs-beside--2.docs-beside--after[docs-beside__rest[docs-pair[docs-pair__text[h3 p] docs-pair__media[div]]] docs-flow.docs-flow--units(2)[docs-pair[docs-pair__text[h3 p]] docs-pair[docs-pair__text[h3 p]]]]]",
  ],
  [
    "a long text run (three columns or more) fills the row itself and stays alone",
    [h("p", "x".repeat(1400)), h("h2", "S"), demo()],
    "docs-flow(3)[docs-section.docs-section--lead[docs-pair[docs-pair__text[p]]]] docs-section.docs-section--wide[h2 docs-pair[docs-pair__media[div]]]",
  ],
  [
    "no text run sits beside a states gallery or a variants matrix",
    [h("p", "lead"), h("h2", "S"), { type: "mdxJsxFlowElement", name: "Variants", children: [] }],
    "docs-flow(1)[docs-section.docs-section--lead[docs-pair[docs-pair__text[p]]]] docs-section.docs-section--wide[h2 docs-pair[docs-pair__media[Variants]]]",
  ],
  [
    "a section of tables and code tiles with the table sections beside it, newspaper columns sized to the run",
    [h("h2", "A"), table(), h("h2", "B"), table(), pre()],
    "docs-tiles[docs-section.docs-section--wide.docs-section--table[h2 docs-pair[docs-pair__media[docs-table-scroll[table]]]] docs-section.docs-section--wide.docs-section--table[h2 docs-pair[docs-pair__media[docs-table-scroll[table] pre]]]]",
  ],
  [
    "short text-only sub-sections of a wide section share one flow, a column each; a heading-only text stacks over its artifact",
    [h("h2", "S"), h("h3", "A"), h("p", "a"), h("h3", "B"), h("p", "b"), h("h3", "C"), demo()],
    "docs-section.docs-section--wide[h2 docs-flow.docs-flow--units(2)[docs-pair[docs-pair__text[h3 p]] docs-pair[docs-pair__text[h3 p]]] docs-pair.docs-pair--stack[docs-pair__text[h3] docs-pair__media[div]]]",
  ],
  [
    "one long text-only sub-section flows into the columns its text fills and may continue across them",
    [h("h2", "S"), h("h3", "A"), h("p", "x".repeat(1000)), h("h3", "B"), demo()],
    "docs-section.docs-section--wide[h2 docs-flow(2)[docs-pair[docs-pair__text[h3 p]]] docs-pair.docs-pair--stack[docs-pair__text[h3] docs-pair__media[div]]]",
  ],
  [
    "the states gallery never shares a row with the text before it",
    [h("h2", "S"), h("p", "intro"), gallery(), h("p", "after")],
    "docs-section.docs-section--wide[h2 docs-pair.docs-pair--stack[docs-pair__text[p] docs-pair__media[StatesGallery]] docs-flow(1)[docs-pair[docs-pair__text[p]]]]",
  ],
  [
    "consecutive table-only sections tile; a demo section breaks the run",
    [h("h2", "A"), table(), h("h2", "B"), h("p", "b"), table(), h("h2", "C"), demo()],
    "docs-tiles[docs-section.docs-section--wide.docs-section--table[h2 docs-pair[docs-pair__media[docs-table-scroll[table]]]] docs-section.docs-section--wide.docs-section--table[h2 docs-pair[docs-pair__text[p] docs-pair__media[docs-table-scroll[table]]]]] docs-section.docs-section--wide[h2 docs-pair[docs-pair__media[div]]]",
  ],
  [
    "a long usage section of a table and code spans the row: it neither tiles nor takes a half row beside Settings",
    [h("h2", "A"), table(), h("h2", "How"), h("p", "x".repeat(1000)), table(), pre()],
    "docs-section.docs-section--wide.docs-section--table[h2 docs-pair[docs-pair__media[docs-table-scroll[table]]]] docs-section.docs-section--wide[h2 docs-pair[docs-pair__text[p] docs-pair__media[docs-table-scroll[table] pre]]]",
  ],
  [
    "a table section much taller than the one beside it leaves the tile run and spans the row, no table tile any more",
    [h("h2", "A"), table(), h("h2", "B"), h("p", "x".repeat(800)), table(), h("h2", "C"), table()],
    "docs-section.docs-section--wide.docs-section--table[h2 docs-pair[docs-pair__media[docs-table-scroll[table]]]] docs-section.docs-section--wide[h2 docs-pair[docs-pair__text[p] docs-pair__media[docs-table-scroll[table]]]] docs-section.docs-section--wide.docs-section--table[h2 docs-pair[docs-pair__media[docs-table-scroll[table]]]]",
  ],
  [
    "an intro taller than a code pair's text and half its code sits beside the whole pair (no split)",
    [h("h2", "S"), h("p", "x".repeat(800)), h("h3", "A"), h("p", "a"), pre()],
    "docs-section.docs-section--wide[h2 docs-beside.docs-beside--1[docs-flow(1)[docs-pair[docs-pair__text[p]]] docs-beside__rest[docs-pair[docs-pair__text[h3 p] docs-pair__media[pre]]]]]",
  ],
  [
    "an intro shorter than a code pair's two-block text sits beside that text, the code under both (split)",
    [h("h2", "S"), h("p", "intro"), h("h3", "A"), h("p", "x".repeat(300)), h("p", "y".repeat(300)), pre()],
    "docs-section.docs-section--wide[h2 docs-beside.docs-beside--1.docs-beside--split[docs-flow(1)[docs-pair[docs-pair__text[p]]] docs-beside__rest[docs-pair[docs-pair__text[h3 p p] docs-pair__media[pre]]]]]",
  ],
  [
    "a code pair whose text is one paragraph does not split: one block cannot fill two columns",
    [h("h2", "S"), h("p", "intro"), h("h3", "A"), h("p", "x".repeat(600)), pre()],
    "docs-section.docs-section--wide[h2 docs-beside.docs-beside--1[docs-flow(1)[docs-pair[docs-pair__text[p]]] docs-beside__rest[docs-pair[docs-pair__text[h3 p] docs-pair__media[pre]]]]]",
  ],
  [
    "text ending in a colon lead-in keeps its run whole and marks the pair leads (code level with the lead-in)",
    [h("h2", "S"), h("p", "the overrides, in order:"), h("ol"), h("p", "shift the accent:"), pre()],
    "docs-section.docs-section--wide[h2 docs-pair.docs-pair--leads[docs-pair__text[p ol p] docs-pair__media[pre]]]",
  ],
  [
    "a colon lead-in with text explaining the code after it marks the pair explains",
    [h("h2", "S"), h("h3", "A"), h("p", "seed it, then stream:"), pre(), h("p", "after")],
    "docs-section.docs-section--wide[h2 docs-pair.docs-pair--explains[docs-pair__text[h3 p p] docs-pair__media[pre]]]",
  ],
];

let failed = 0;
for (const [name, input, expected] of cases) {
  try {
    assert.equal(shape(structuredClone(input)), expected);
  } catch (e) {
    failed++;
    console.error(`FAIL ${name}\n  ${(e as Error).message.split("\n").join("\n  ")}`);
  }
}
console.log(failed ? `docs-sections: ${failed}/${cases.length} failed` : `docs-sections: ${cases.length}/${cases.length} pass`);
process.exit(failed ? 1 : 0);
