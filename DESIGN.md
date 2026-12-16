# Design

<!-- impeccable:design-schema 1 -->

System for **Img-Gene**. Dark-only, purple identity, no framework component library.
Tokens live in `src/styles/theme.css`; base rules in `src/styles/base.css`; brand-specific
utilities in `src/styles/components.css`. Entry point: `src/styles/index.css`.

## Concept

**The aperture.** The mark (`src/assets/logo.png`) is a purple-and-blue camera lens iris, so
the whole interface borrows the vocabulary of a camera: a dark viewfinder you compose inside,
framed images, metadata captions, one point of light. Every decorative decision should be
defensible as "something a lens or a light box does", not "something a SaaS landing page does".

## Palette

Purple stays the identity. It is rebuilt as one ramp plus neutrals instead of a scatter of
purple/pink/blue utility classes.

| Token | Hex | Role |
| --- | --- | --- |
| `--color-canvas` | `#0a0710` | Page ground. Never pure black. |
| `--color-surface` | `#120c1d` | Panels, cards, sidebar. |
| `--color-surface-raised` | `#1a1229` | Inputs, hovered rows, nested panels. |
| `--color-line` | `#2b2040` | Hairline borders on surface. |
| `--color-line-strong` | `#3d2e5a` | Focus-adjacent borders, dividers that carry weight. |
| `--color-ink` | `#ece7f7` | Body and headings. |
| `--color-ink-muted` | `#8d7fae` | Secondary copy, labels, placeholders. **5.5:1 on canvas, 4.6:1 on raised surface.** |
| `--color-ink-faint` | `#82749e` | Large or non-essential only. Do not use on raised surfaces. |
| `--color-iris-500` | `#7b57f5` | Primary accent: CTAs, active nav, focus ring. |
| `--color-iris-600` | `#6642da` | CTA bottom stop, pressed state. |
| `--color-iris-400` | `#9170fb` | Mark, glow, non-text accents only (**3.4:1 with white — never text on it**). |
| `--color-iris-200` | `#cab9ff` | Link text on dark, small caps on brand surfaces. |
| `--color-aperture-400` | `#4ea8ff` | Logo's cool edge. Use only inside the mark and one gradient stop. |
| `--color-success` | `#4bd4a0` | Confirmed state, included features. |
| `--color-warning` | `#f0b429` | Rate-limit notice. |
| `--color-danger` | `#ff7a72` | Errors, destructive. |

Rules:
- One accent family per surface. `iris` carries action and identity; `aperture` is a highlight, not a second brand color.
- No pink, and no purple→pink→blue headline gradient (that was the incumbent look and reads as generated filler).
- Secondary text is tinted from the purple hue, never neutral gray.
- Body copy and placeholders must clear 4.5:1 against their own background; check the pair, not the page.

## Typography

Two families, loaded from Google Fonts in `index.html`:

- **Display — Bricolage Grotesque** (600/700). Wordmark, headings, hero. Tight tracking, never above `4.5rem`.
- **Text — Instrument Sans** (400/500/600). Everything else, including buttons and form labels.

Scale (all in `theme.css`, so `text-display`, `text-h2`, `text-lead`… are real utilities):

| Utility | Size | Use |
| --- | --- | --- |
| `text-display` | `clamp(2.6rem, 6vw, 4.25rem)` / 1.03 / -0.03em | Hero H1 only |
| `text-h2` | `clamp(1.75rem, 3vw, 2.375rem)` / 1.15 / -0.02em | Section titles |
| `text-h3` | `1.25rem` / 1.3 | Card and step titles |
| `text-lead` | `clamp(1.0625rem, 1.5vw, 1.25rem)` / 1.6 | Support sentence under a heading |
| default body | `1rem` / 1.65, measure `min(65ch, 100%)` | Paragraphs |
| `text-kicker` | `0.75rem` / uppercase / 0.14em | Eyebrow labels, metadata |

Rules: a measure never runs past ~75ch; headings use `text-balance`; numeric output (timers,
char counts, image dimensions) uses `tabular-nums`; UI labels are sentence case, not shouty caps.

## Radius, spacing, elevation

- `rounded-card` = `1.25rem` (panels), `rounded-control` = `0.875rem` (buttons, fields, chips). One
  pair only — do not mix 8/12/16/24px radii across a screen.
- Spacing rhythm: groups tight (`gap-2`/`gap-3`), sections generous (`py-20` desktop, `py-14` mobile),
  always more space above a heading than below it.
- `shadow-lift` — offset + blur, used for raised panels and the image stage.
- `shadow-panel` — the deep stack under the hero frame.
- `shadow-iris` — violet glow with a downward offset, only on the primary CTA and active nav item. A
  zero-offset colored halo is decoration; this one has an offset.

## Signature motifs

1. **Aperture ring** — the `BrandMark` SVG (ring + hexagon iris + pupil), vectorised from
   `logo.png`. The PNG ships a white plate that fights the dark ground, so chrome uses the vector.
2. **Viewfinder frame** — corner brackets around any image stage or gallery tile
   (`@utility viewfinder`). This is how the product presents a picture.
3. **One light source** — a single edge-anchored radial glow at the top of the page
   (`@utility stage-light`). No aurora blobs, no background mesh behind text.
4. **Grain** — 3% noise over the canvas (`@utility grain`) so large dark areas do not band.
5. **Metadata chips** — real `493×621` style captions on gallery images, sized from the actual files.

## Motion

- Enter: 380–520ms, `ease-out-soft` `cubic-bezier(.22,1,.36,1)`, 10–14px rise + fade, 60ms stagger.
- State change (hover, press, focus): 150–220ms. Press scales to `0.97`, never bounces.
- Generating: the aperture rotates once per 1.1s while status copy swaps every 1.4s; the ring is the
  product's own mark, so the wait reads as "the lens is working".
- Interrupt: rate-limit and error states replace the stage content in place; nothing unmounts the
  composer, nothing re-lays-out the page.
- `prefers-reduced-motion`: all of the above collapses to instant opacity changes; the generating
  state shows a static ring with a pulsing label instead.

## Component contracts

- **Button** — `primary` (iris 500→600 vertical gradient, white label, `shadow-iris`), `ghost`
  (transparent, `line-strong` border), `quiet` (text only, muted → primary on hover). Radius
  `rounded-control`, height 48px, focus-visible ring 2px `iris-500` offset 2px. Disabled is
  `opacity-55` + `cursor-not-allowed`, never hidden, and the reason stays visible next to it.
- **Field** — label above the input, hint/error below, background `surface-raised`, border `line`,
  focus border `iris-500` + ring. Error text is `danger` with an icon, never color alone.
- **Panel** — `surface` + 1px `line` + `rounded-card`. No per-card theme overrides: `data-theme` is
  banned project-wide, the theme is set once at `:root`.
- **Image stage** — four real states: empty, generating, error, ready. Only `ready` renders a Download
  control.

## Banned

daisyUI classes and `data-theme` switching · purple→pink gradient text · rows of three or four equal
feature cards · invented testimonials, user counts, ratings, or press · "Coming soon" links that go
nowhere · dead menu items · a Download button with no image · neutral-gray secondary text · aurora
blobs · site-wide glassmorphism · a light theme.

## Known gaps

No payment flow exists, so paid tiers are presented as planned, with the Subscribe action disabled
rather than wired to nothing. Free-tier limits (30/day, 5/minute) are the numbers the backend actually
enforces; Pro/Premium numbers are intent, not implemented quota, and the page says so.
