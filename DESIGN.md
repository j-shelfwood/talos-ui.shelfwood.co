# Talos UI visual direction

Antispace is the primary visual reference for the Talos homepage and showcases.
Use this guide when planning, implementing or reviewing changes. It records the
intended direction. The current site is a work in progress.

**A small, sharply lit subject in a deep, nearly black space.** At first glance
you see the mark and the words. A moment later you notice something in the dark.
When you interact, the interface makes the result unmistakable.

## What to remember if the references disappear

Two surviving views show how much can change while the identity stays intact.

- **Wordmark-led view.** A thin horizontal navigation strip floats near the top.
  Its ends are cut at an angle. A barely visible human profile occupies the
  centre behind a widely spaced name. A small, bright, downward-pointing triangle
  sits immediately to the right of the name. The surrounding halo makes the
  triangle appear luminous. A faint line of supporting text and a small centred
  action sit below. Tiny peripheral details become visible on a second look.
- **Mark-led view.** The triangle moves above a short, light-weight, two-line
  heading. A much smaller line and compact action follow on the same axis.
  There is a large interval of black before a fine rule and a row of figures.
  The figures carry a trace of cool colour. The mark still gets the brightest
  white and the most space.

The shared characteristics are **central alignment, generous empty space,
thin angular edges, widely spaced type and very selective light**. The face,
figures and product copy belong to those particular compositions. Talos can
leave them out.

## How to apply it to Talos

| Element | Direction | Signs of drift |
| --- | --- | --- |
| Composition | Give each viewport one focal point. Centre the opening composition. Let its margins be the largest shapes on the screen. | The wordmark fills the width, the navigation competes with it, or several demos demand attention at once. |
| Identity | Use the [Talos triangle](apps/showcase/public/favicon.svg). Keep the solid silhouette and the shallow notch in the lower-right edge visible through the glow. | A generic starburst, orb or illustration becomes the brand. |
| Type | Use the Talos display face at a light weight. Set short headings in spaced capitals. Reserve compact mono for captions, values and shortcuts. Keep prose in sentence case with normal spacing. | Bold, tightly tracked poster type dominates. Body copy inherits the tracking or faintness of decorative labels. |
| Light | Keep most of the field close to black. Place a small white core and a soft, rapidly fading halo at the focal point. Let a second, dimmer reflection pick out a nearby edge. | A broad blue wash lights the entire viewport. Every border glows equally. |
| Depth | Arrange faint grain or a half-visible form behind a crisp foreground. Leave some areas completely quiet. | Multiple grids, waves and particles overlap. Background details read as controls or fake data. |
| Geometry | Use fine rules, shallow chamfers, narrow floating navigation and compact actions. Align cuts and baselines across elements. | Nested frames, oversized pills, decorative brackets or a permanent application sidebar dominate the landing page. |
| Colour | Keep the surrounding interface neutral. Use colour for meaningful state or the work being edited. Pair state colour with text, shape or position. | Each showcase gives the entire page a new palette. A decorative colour looks like a warning. |
| Motion | Let light gather, an edge resolve or a new subject come into focus. Keep the resting state quiet. | Several permanent loops compete, every section flies in, or motion delays input. |

### Opening sequence

1. **Identity.** Show the Talos mark, a restrained wordmark, one clear sentence
   about web components and a primary route into the collection. Keep the
   opening free of editors, dashboards and configuration panels.
2. **Discovery.** Reveal a small group of working components. Let someone
   discover the quality of focus, selection and feedback through direct use.
   Keep the complete inventory in the gallery.
3. **Composition.** Show what the components do together. Give each tool a
   clear task and a visible result. Keep the surrounding typography,
   navigation and materials consistent across tools.
4. **Explanation.** Move from the interaction to its underlying principle,
   appearance settings and implementation. Give code and documentation
   enough contrast and density for sustained reading.

This sequence describes the visitor's experience. Sections can share a screen.
On narrow displays preserve the order, shorten labels and reduce tracking
before shrinking the text. Keep controls comfortably tappable.

### Where motion and colour earn their place

Follow the existing [form encodes function](apps/showcase/src/content/docs/docs/form-encodes-function.md)
principle. A visitor should be able to tell what an effect means.

- **Audio mixer** — the waveform follows the mix. A live indicator follows
  playback and settles when sound stops.
- **Type press** — the poster can be vivid. Keep the controls quiet so that
  changing an ink colour has an obvious result.
- **Image studio** — let the image supply the colour. Use a crisp divider and
  clear labels to distinguish the two versions.
- **Navigation** — hold shared landmarks steady while the subject changes.
  The destination should be usable immediately. Keep the docs dial responsive
  to the first wheel or keyboard event.
- **Ambient light** — if it follows the pointer, use a soft falloff and low
  contrast. It must never resemble focus, selection or a loading indicator.

## Review before shipping

- [ ] At thumbnail size, can you identify the intended focal point immediately?
- [ ] At full size, is there a quieter detail to discover on a second look?
- [ ] With all effects paused, does the composition still have depth and a clear next action?
- [ ] Can you explain what changes in response to each interaction?
- [ ] Do the three showcases look related when their artwork is covered?
- [ ] On a phone, does the opening still have breathing room without clipped text or horizontal scrolling?
- [ ] In light mode, does the hierarchy survive through contrast and spacing?
- [ ] With keyboard navigation and reduced motion, are focus, state and content immediately visible? Check the site motion switch as well as the OS preference.

## Evidence and limits

The values below describe the reference. They are starting points for visual
comparison, not Talos package defaults.

- [Wordmark screenshot](https://cdn.sanity.io/images/q0fo807q/production/91d8b12e17307799985653880f4c8ca646273687-3648x2138.png?auto=format&fit=max&q=100&w=1200)
  and [Antispace blog image](https://storage.ghost.io/c/90/60/90604f07-c2cb-4dbe-9ec4-7038096f60ae/content/images/2025/04/anti-space-2.png).
  The colourful frame around the first screenshot is outside the site.
- [Mark-led screenshot](https://img.seektool.ai/anti-space.webp) and
  [29 April 2025 archived page](https://web.archive.org/web/20250429054948/https://anti.space/).
  The archived headline uses light weight and tracking of `0.16em` on the
  first line and `0.12em` on the second.
- [Archived stylesheet](https://web.archive.org/web/20250429054948id_/https://anti.space/_next/static/css/bdd34938de61c0fc.css).
  Its darkest base token is `hsl(0 0% 3%)`, approximately `#080808`.
  It declares TT Interphases Pro and Mono under the names Anti and Anti Mono,
  alongside Borda, Geist and Monaspace Krypton. It defines grain, flicker,
  line drawing, glow, blur and typing animations. A definition alone cannot
  establish which effects ran together, their prominence or their timing.
- The archived page links to the original [main demo](https://storage.googleapis.com/antibadge/demo/MainDemoVid.mov),
  [knowledge demo](https://storage.googleapis.com/antibadge/demo/KnowledgeDemo.mov)
  and [character animation](https://storage.googleapis.com/antibadge/demo/CharacterCircle.mov).
  These are product references. [Max Rovensky's project notes](https://maxrovensky.com/work/antispace)
  also document a Three.js shader orb inside the product.

Use Talos's own assets, fonts and tokens. Preserve the relationships described
above even if a source link or a particular implementation changes.
