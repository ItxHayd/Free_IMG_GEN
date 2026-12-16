# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: individual creators — hobbyists, indie designers, writers, small-business operators — who want a picture that does not exist yet and have no illustration budget or drawing skill. They arrive with a vague idea, not a spec, and they are in a low-stakes, exploratory mood: they will type, look, laugh, retype.

Secondary: developers and students reading the repository as a MERN + Cloudflare Workers AI reference implementation.

## Product Purpose

Img-Gene turns a written prompt into a downloadable image. It exists to make image generation free to start and instant: no install, no credit card, no queue, one text box, one button.

Success for a first-time visitor is a downloaded image in under a minute. Success for the product is that a free user who hits their limit understands why and can see exactly what they would get for paying.

## Positioning

Free starting point with no card and no install: signing up takes seconds and the first image follows immediately. The generator itself sits behind an account (`/home`), because the limit that defines the product is enforced per user and needs an identity to count against. The mechanism a competitor could not copy-paste is that honest limit — a real server-side per-user rate limit, paired with a pricing page that describes the same numbers the code actually applies.

## Operating Context

Browser only, desktop and mobile. Sessions are short and bursty: a user generates a handful of images, downloads one or two, leaves. There is no collaboration, no project workspace, no export pipeline, and no editing surface — generation and download are the whole job.

Generation runs through a Cloudflare Workers AI endpoint. User accounts live in MongoDB via the Express backend; Google OAuth and email/password both issue a JWT stored in `localStorage`. Upstash Redis enforces rate limits.

## Capabilities and Constraints

- **Working today:** email/password signup and login (bcrypt + JWT), Google OAuth login, protected `/home`, Cloudflare Worker image generation, Upstash rate limiting, three-tier pricing page.
- **Generation path is being moved server-side.** Until this change, the browser called the Worker directly with a bearer token hardcoded in `PromptBox.tsx`. Target state: `POST /api/generate` verifies the JWT and applies the per-user rate limit, then calls the Worker using `CLOUDFLARE_AI_TOKEN` held only on the server. The Worker URL and token must never ship in the client bundle.
- **No payment processing exists.** Pricing tiers are a designed surface; Subscribe buttons are inert by decision, not by omission. Do not add claims of checkout, billing, or active subscriptions.
- **daisyUI is being removed deliberately.** The project keeps Tailwind CSS v4 and builds its own primitives against design tokens. Do not reintroduce daisyUI classes, its `data-theme` switching, or its component names.
- **Single dark theme.** No light mode and no theme toggle. Per-component `data-theme` overrides are banned; the theme is set once at the root.
- **Image history is session-scoped and in-memory.** There is no persistence layer for generated images, no server-side gallery, and no per-user image store. Do not describe history as saved, synced, or permanent.
- **Quota model is not yet reconciled.** The pricing page advertises 30 / 500 / unlimited images per day. The backend currently applies one global Upstash sliding window of 2 requests per 90 seconds, keyed to a single fixed string rather than to a user. Per-user enforcement on the generate route is the target; true daily-quota accounting would need persistent per-user counters, which do not exist. Treat the daily numbers as the intended plan, not as implemented behavior.
- **Undecided product facts:** whether free users get a watermark (the pricing page currently claims "Watermark-free" on every tier, including Free, which contradicts the tiering), whether Google OAuth accounts are persisted to MongoDB (login decodes the credential client-side and navigates without calling the backend), and whether the Worker model supports aspect-ratio or style controls.

## Brand Commitments

- **Name: Img-Gene**, used consistently across the wordmark, page titles, and copy. The repository and older screens call it "AI-Img Genration" and "ai-img-gen"; those spellings are retired. "Genration" is a typo and must not reappear.
- **Purple is the identity** and stays the identity. The commitment is to rebuild it as a disciplined system rather than replace it.
- **`src/assets/logo.png` is the mark**: a purple-and-blue camera-lens iris on white. The lens/aperture/iris idea is the brand's own imagery and is available as a motif.
- Voice is direct and a little playful, never corporate. No invented testimonials, customer counts, ratings, or benchmarks.

## Evidence on Hand

- Six real generated sample images at `src/assets/samples/sample (1).jpg` … `sample (6).jpg`, supplied by the author. Filenames contain spaces and must be renamed or imported so the bundler resolves them.
- `src/assets/logo.png` — the lens mark, shown above.
- `src/assets/google-icon.svg`, `src/assets/downloadLogo.svg`, `src/assets/guest.svg` — third-party SVG-repo icons; `guest.svg` is a settings-gear placeholder used as a profile avatar and is not a real avatar.
- Working Express backend under `backend/` with MongoDB, bcrypt, JWT, and Upstash wiring.
- **Absent, and not to be fabricated:** testimonials, case studies, user or revenue numbers, press, security/compliance claims, SLA or uptime claims, named customers, and any statement that a paid plan is purchasable.

## Product Principles

1. **The first image is the pitch.** Anything that stands between a visitor and a generated picture is a conversion leak; explanation earns its place only after the demo.
2. **Limits are told honestly.** When the product restricts a user, it says why, says what they get instead, and the numbers on the page match the numbers in the code.
3. **One system, applied everywhere.** Surfaces share tokens, spacing, and component vocabulary; consistency is the brand's proof of competence.
4. **Every control does something.** No dead buttons, no placeholder menu items, no nav that leads nowhere. Either wire it or remove it.
5. **Free must feel generous, not broken.** The no-cost path is a real product, not a truncated demo held hostage behind a paywall.

## Accessibility & Inclusion

No formal conformance target was set by the user. Treat WCAG 2.2 AA as the working floor: keyboard-operable controls, visible focus, text contrast at or above 4.5:1 for body copy, and motion that respects `prefers-reduced-motion`. Full keyboard parity for the OAuth button is limited by Google's own iframe.
