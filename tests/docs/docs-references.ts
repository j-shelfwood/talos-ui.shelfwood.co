/**
 * Pins what the site's source names in the talos-ui package: a CDN snippet in
 * the docs pins the minor version the site runs, and every `var(--talos-*)`
 * is a token the package or the site defines. Both fail without an error in
 * the browser. Reads source files, no browser.
 * Run: bun run test:docs-references
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import pkg from "../../package.json";

const read = (dir: string) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => /\.(astro|css|mdx?|mjs|ts)$/.test(name))
    .map((name) => ({ file: `${dir}/${name}`, text: readFileSync(`${dir}/${name}`, "utf8") }));

const site = [...read("src"), ...read("config")];
const talos = read("node_modules/@j_shelfwood/talos-ui/src");

const minor = pkg.dependencies["@j_shelfwood/talos-ui"].split(".").slice(0, 2).join(".");
const pins = site.flatMap(({ file, text }) => [...text.matchAll(/npm\/@j_shelfwood\/talos-ui@([\d.]+)/g)].map((m) => ({ file, pin: m[1] })));
assert.ok(pins.length > 0, "the docs show a CDN snippet");
assert.deepEqual(pins.filter((p) => p.pin !== minor), [], `CDN snippets pin ${minor}`);

const defined = new Set(
  [...site, ...talos].flatMap(({ text }) =>
    [...text.matchAll(/(--talos-[\w-]+)["'`]?\s*:|@property\s+(--talos-[\w-]+)|setProperty\(\s*["'`](--talos-[\w-]+)/g)].map((m) => m[1] ?? m[2] ?? m[3]),
  ),
);
const unknown = site.flatMap(({ file, text }) =>
  [...text.matchAll(/var\((--talos-[\w-]+)\s*[,)]/g)].filter((m) => !defined.has(m[1])).map((m) => `${file}: ${m[1]}`),
);
assert.deepEqual(unknown, [], "every talos token the site reads is defined");
console.log(`docs references: ${pins.length} CDN pins at ${minor}, talos tokens defined: ok`);
