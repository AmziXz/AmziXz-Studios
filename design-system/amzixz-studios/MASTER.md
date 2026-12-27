# AmziXz Studios — design system (Master)

The source of truth for how studios.amzixz.me looks. It sits where
[ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) looks
for a persisted design system (`design-system/<project-slug>/MASTER.md`), so a
later run of that tool finds it instead of regenerating one.

**This file was written by hand, not by `--persist`.** The tool's raw output
was checked against the product and the brand, and parts of it were wrong for
this site. What was kept and what was overridden are both recorded below, so the
next person can tell a decision from a default. Do not regenerate over it with
`--force`.

## Version 4: "You ask, we deliver", taken literally (2026-12-27)

The brief from the owner: make the site "look much better and more advanced",
using every skill available.

### The idea

The studio's promise is its headline, so the first screen keeps it in front of
the visitor. They say what the website is for, how it should feel and what it
is called, and the page draws that site at once, in a browser window and on a
phone. **That is the one bold place.** Everything after it is quiet.

1. **Ask** (`.ask`): the headline, three questions, and the sketch.
2. **Standard** (dark): one sentence, four promises, and the gold monogram as a
   real 3D object that turns.
3. **Services** (light): three objects, one per kind of project. This merges
   the old Services and Engagements, which said the same thing twice.
4. **Process** (dark): three papers on a desk, the enquiry, the quote and the
   handover, dealt one at a time and carrying the name the visitor typed.
5. **Work** (light): amzixz.me in a window and on a phone, light or dark.
6. **Questions**, then **Enquiries** (dark): the form already knows the sketch,
   and says so, with a way to leave it out.

The sketch is honest about itself: the note under it says it is a quick sketch
by the page and not client work. The four sample businesses have no names or
numbers that could pass for real clients. Keep it that way.

### Tokens

Set per section with `data-theme`. Ratios are against `--bg` / `--surface`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#d4d9e9` | `#10132a` | Page |
| `--surface` | `#e6e9f4` | `#1a1e3a` | Form fields, papers |
| `--ink` | `#0e0f13` (13.6 / 15.8) | `#eef0fa` (16.1 / 14.3) | Headings, body emphasis |
| `--muted` | `#3f4453` (6.9 / 8.0) | `#b0b6cf` (9.1 / 8.1) | Body text |
| `--edge` | `#525767` (5.1) | `#949bb8` (6.7) | Field and chip edges |
| `--accent` | `#6f5219` bronze (5.1 / 6.0) | `#d4b36a` gold (9.1 / 8.1) | Checks, focus, the flag |
| `--error` | `#9a2f12` (5.3 / 6.2) | `#f3ab92` (9.6 / 8.6) | Form errors |
| `--btn` on `--btn-ink` | ink on paper (17.3) | gold on black (9.3) | The main button |
| `--line` | translucent | translucent | Decoration only |

The dark is the indigo of the light page gone to night, not black: it keeps the
two halves in one family and lets the gold be the only warm thing.

### Rooms

On the first screen the colours follow the answers: `html[data-for][data-feel]`
in `style.css`. Four businesses times three feelings make twelve rooms. Calm is
a light tint, bold is one full colour, elegant is dark (there `sketch.js` also
switches the section and the header to `data-theme="dark"`).

| | |
|---|---|
| `--room` | the page behind it all; carries the page's own text |
| `--s-bg`, `--s-ink`, `--s-soft` | the sample site: page, headline, small text |
| `--s-pop`, `--s-on` | its button, and the text on it |
| `--s-panel` | its window bar |

Weakest pair in all twelve, measured 2026-12-27: page text 8.3, page body 6.4,
field edges 3.1 (needs 3), sample headline 8.5, sample small text 6.7, sample
button 5.8. **A new business or feeling needs all six measured.**

### Type

Mona Sans only, for everything that is read, in sentence case. Headlines are
wide (125%) and regular in weight, close-set. JetBrains Mono is left only for
the message preview's code-like parts. The first headline is sized in CSS from
its number of letters (`--chars`, counted by the template), so it fills the
width in any language without a script.

### The objects

The wheel, cup, lens, bottle, the three service shapes and the still monogram
are our own models, made for this site in Blender and rendered at 900px with a
transparent background. None is stock and none is a photo of a real product.
The scripts that made them are not in this repository, because everything here
is public. The turning monogram (`assets/gold.js`) is the logo's own outline
with thickness, drawn with plain WebGL from `mark3d.bin` (10 KB); where WebGL is
missing, or before it starts, `mark-gold.webp` is shown.

### Motion

- **On for everybody by default, also where the computer asks for less motion.**
  That is the owner's decision (2026-12-27, for both sites). The switch at the
  bottom of the page turns it off and is remembered. Read
  `html[data-motion]` in CSS and scripts, never the media query, and test with
  it off too.
- **Time, never scroll position.** A script sets an attribute, CSS transitions
  of `transform` and `opacity` do the move. Nothing is tied to the wheel.
- One arrival (the window, phone and object come in), one answer (the sketch
  goes back to grid paper and is redrawn), the dealt papers, the turning gold.
  No fade-up on every section.

### How it was derived

| Source | Said | Used? |
|---|---|---|
| ui-ux-pro-max, design system for a small web studio | Storytelling chapters, "Product Demo + Features", minimalism | Yes: the demo is the hero, the rest is quiet. |
| ui-ux-pro-max, UX: live updates | One status message, not one per change | Yes: `#sketch-status` says "Sketch: Café, Elegant". |
| ui-ux-pro-max, UX: motion | Honour reduced motion | Overridden by the owner; replaced by a visible switch. |
| frontend-design | Boldness in one place; no label above every heading; no second colour in headings; no capitals for labels | Yes. This removed version 3's `// labels`, gold heading ends and capitals. |

## Overrides, and why

- **No scroll-jacking.** The Citrix site turns one wheel tick into one page.
  Here the page scrolls normally.
  Hijacked scrolling breaks the brief form, find-in-page, keyboard scrolling
  and menu jumps, and the ui-ux-pro-max UX data flags it as a motion-sickness
  trigger.
- **Motion ignores the computer's reduced-motion setting** unless the visitor
  uses the switch. See Motion above; do not "fix" this without asking the owner.
- **No GSAP, no three.js:** the site still ships no dependencies. The objects
  are pictures, the depth is CSS 3D transforms, and the monogram is about 150
  lines of WebGL.
- **No testimonials section:** the pattern asks for social proof. There are no
  client testimonials yet, and inventing them is worse than leaving the slot
  out.

## Content rule: Recent work

Only work that is **live, confirmed and defensible** goes in Recent work:

- **live:** a visitor can open it;
- **confirmed:** every fact on the card is true, and the name is final;
- **defensible:** if a client asks how it was built, the answer matches the card.

As of 2026-09-26 that is only amzixz.me. Two projects were considered and
held back:

- **Sable** (Discord bot): not live, name not final, no confirmed feature set.
  The bot is also off the offer entirely until it launches. The previous
  version of this page called it "Live", which was false.
- **Risku Matrica** (client project): name unconfirmed (the codebase is
  `riska-matrica-v0`), the client is unknown, and so is whether they can be
  named. Who wrote it is also unconfirmed. Add it when those are answered.

## Height, not just width (2026-09-26, still true)

Display sizes use `min()` of a width-based and a height-based value. Width alone
put the first button below the fold on every common laptop: 1536x700 (1920x1080
at 125% Windows scaling), 1366x625 and 1280x590. Test the fold at those sizes,
in both languages; Latvian runs longer.

Measured on 2026-12-27 (version 4): "Request a quote" is fully on the first
screen at 1280x590, 1366x625, 1536x700, 1665x895 and 1920x950 in both
languages; no horizontal scroll at 360, 390, 768, 1024, 1280, 1366, 1536, 1665
and 1920 wide. On a phone the sketch comes before the questions, so a tap
visibly changes it.

## Earlier versions, for the record

- **Version 3 (2026-10-10), "made to measure":** full-screen chapters sliding
  over each other, one capitals headline, the monogram behind it, rulers and a
  pointer readout. After the owner's references Noomo and Citrix / Red Bull
  Racing. Its periwinkle page, Mona Sans and pill buttons live on.
- **Version 2 (2026-09-26), "premium":** Cormorant and Montserrat, black and
  gold.

Their full reasoning is in git history.

## Anti-patterns for this site

- The name in capitals. It is always written **AmziXz** (owner, 2026-10-10),
  so nothing that shows it may use `text-transform: uppercase`.
- Gold text on a light page (use `--accent`, which is bronze there).
- A second colour inside a heading, labels above headings, capitals for labels.
- Rows of identical rounded cards. Lists here are text and hairlines; only
  things that are objects (window, phone, paper) have a shadow.
- A sample business that could be mistaken for a real client.
- Gold outlines on buttons (the version 2 look).
- Emoji as icons.
- Scroll-jacking, motion tied to the scroll position, or motion the switch does
  not stop.
- Any claim about a project that the owner has not confirmed.
- A price on one service but not the others (see README, Pricing).
- Hover-only affordances: hover styles are gated behind
  `@media (hover: hover) and (pointer: fine)`.
