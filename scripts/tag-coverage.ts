#!/usr/bin/env bun
// Counts, per <talos-*> tag in the pinned package's custom-elements.json, how
// many built pages (apps/showcase/dist/**/*.html) contain it. Exits 1 when a
// tag appears on no page.
import { Glob } from "bun";
import manifest from "@j_shelfwood/talos-ui/custom-elements.json";

const dist = new URL("../apps/showcase/dist/", import.meta.url).pathname;
const tags: string[] = manifest.modules.flatMap((m: any) =>
  (m.declarations ?? []).map((d: any) => d.tagName).filter(Boolean),
);
const pages: string[] = [];
for await (const f of new Glob("**/*.html").scan(dist)) pages.push(await Bun.file(dist + f).text());

let missing = 0;
for (const tag of tags.sort()) {
  const re = new RegExp(`<${tag}[\\s>]`);
  const n = pages.filter((p) => re.test(p)).length;
  if (n === 0) missing++;
  console.log(`${tag.padEnd(20)} ${n}`);
}
console.log(`${tags.length} tags, ${pages.length} pages, ${missing} without a page`);
process.exit(missing ? 1 : 0);
