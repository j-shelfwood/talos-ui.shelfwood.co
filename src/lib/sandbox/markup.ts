import { read, type Value, type SandboxConfig } from "./binding";
import type { Setting } from "./types";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Whether `v` is what the element shows with the setting left out. */
const isDefault = (s: Setting, v: Value) => {
  if (s.kind === "switch") return v === null;
  if (s.kind === "choice") return v === null || v === "" || v === s.default;
  return v === null || v === s.default;
};

/** Markup of the live element with every default-valued setting left out. */
export function serialise(el: HTMLElement, cfg: SandboxConfig, children = ""): string {
  if (cfg.tag) {
    const attrs = cfg.settings
      .map((s) => [s, read(el, s)] as const)
      .filter(([s, v]) => !isDefault(s, v))
      .map(([s, v]) => (s.kind === "switch" || v === s.bare ? s.name : `${s.name}="${esc(v ?? "")}"`));
    const open = `<${cfg.tag}${attrs.map((a) => ` ${a}`).join("")}>`;
    return children ? `${open}\n${children}\n</${cfg.tag}>` : `${open}</${cfg.tag}>`;
  }
  const clone = el.cloneNode(true) as HTMLElement;
  clone.removeAttribute("data-sandbox-target");
  for (const node of [clone, ...clone.querySelectorAll("*")]) {
    for (const a of [...node.attributes]) if (a.name.startsWith("data-astro-")) node.removeAttribute(a.name);
  }
  if (clone.getAttribute("class") === "") clone.removeAttribute("class");
  return pretty(clone.outerHTML);
}

const VOID = new Set(["area", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "wbr"]);

/**
 * The server-rendered children of a custom element target (a wrapped button,
 * a list), as the scene wrote them: Astro's scoping attributes dropped, one
 * element per line, indented by nesting under the tag, and an element that
 * holds only text kept on one line. Empty for a self-rendering element.
 */
export function childMarkup(html: string): string {
  const tokens = html
    .replace(/\s+data-astro-[\w-]+(="[^"]*")?/g, "")
    .replace(/\s+/g, " ")
    .split(/(<[^>]+>)/)
    .map((x) => x.trim())
    .filter(Boolean);
  const lines: string[] = [];
  let depth = 1;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const name = tok.match(/^<\/?([a-z][\w-]*)/i)?.[1]?.toLowerCase();
    const pad = "  ".repeat(depth);
    if (tok.startsWith("</")) {
      depth = Math.max(1, depth - 1);
      lines.push("  ".repeat(depth) + tok);
    } else if (name && !VOID.has(name) && !tok.endsWith("/>")) {
      const text = tokens[i + 1];
      if (text && !text.startsWith("<") && tokens[i + 2] === `</${name}>`) {
        lines.push(pad + tok + text + tokens[i + 2]);
        i += 2;
      } else if (tokens[i + 1] === `</${name}>`) {
        lines.push(pad + tok + tokens[i + 1]);
        i += 1;
      } else {
        lines.push(pad + tok);
        depth++;
      }
    } else {
      lines.push(pad + tok);
    }
  }
  return lines.join("\n");
}

/** Lays a CSS block's markup out one element per line, indented by nesting (childMarkup). */
function pretty(html: string): string {
  const m = html.match(/^(<[^>]+>)([\s\S]*)(<\/[a-z0-9-]+>)$/i);
  if (!m) return html;
  const inner = childMarkup(m[2]);
  return inner ? `${m[1]}\n${inner}\n${m[3]}` : html;
}

/** Light syntax colouring with the talos code tokens: tags, attribute names, strings. */
export function highlight(code: string): string {
  const html = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return html.replace(/(&lt;\/?)([a-z][a-z0-9-]*)([^&]*?)(\/?&gt;)/gi, (_m, open, name, rest, close) => {
    const attrs = rest.replace(
      /([a-z_:][-a-z0-9_:.]*)(=)("[^"]*")?/gi,
      (_a: string, n: string, eq: string, val = "") =>
        `<span class="tok-attr">${n}</span>${eq}${val ? `<span class="tok-str">${val}</span>` : ""}`,
    ).replace(/(\s)([a-z][-a-z0-9]*)(?=\s|$)/gi, '$1<span class="tok-attr">$2</span>');
    return `<span class="tok-punct">${open}</span><span class="tok-tag">${name}</span>${attrs}<span class="tok-punct">${close}</span>`;
  });
}

