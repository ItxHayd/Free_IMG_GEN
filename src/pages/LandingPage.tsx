import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Nav from "../components/Nav";
import Wordmark from "../components/Wordmark";
import Viewfinder from "../components/Viewfinder";
import { LinkButton } from "../components/Button";
import { sampleImages } from "../lib/sampleImages";
import { FREE_LIMITS } from "../lib/config";
import { lenis } from "../lib/lenis";
import { useAuth } from "../context/AuthProvider";

const steps = [
  {
    title: "Describe it",
    body: "Subject, setting, light, then style. Thirty characters is the floor — a model works better with something concrete than a single word.",
  },
  {
    title: "The lens runs",
    body: "Your prompt goes to a Flux model on Cloudflare, not into an ad network or a data broker. Most frames land in five to twenty seconds.",
  },
  {
    title: "Keep it",
    body: "The PNG downloads straight to your machine. The last 24 images stay in the tab, and any of them can go back into the prompt box with one click.",
  },
];

const features = [
  {
    title: "Limits you can see",
    body: "The per-user rate limit is enforced on the server, and the countdown you get when you hit it is the real window — not a guess.",
  },
  {
    title: "Watermark-free, full-resolution",
    body: "Every plan outputs 1024 × 1024 PNG with nothing stamped on it. Paid tiers buy headroom, not better pictures.",
  },
  {
    title: "Session history, no tracking",
    body: "Your images live in this tab, not in a database we sell. Close the tab and they are gone; that is the point.",
  },
  {
    title: "Two ways in",
    body: "Email and password, or Google. Both land in the same studio with the same allowance, and neither needs a card.",
  },
];

const teaserPlans = [
  { name: "Free", price: "$0", detail: `${FREE_LIMITS.perDay} a day · live today` },
  { name: "Pro", price: "$12", detail: "250 a day · planned" },
  { name: "Premium", price: "$39", detail: "1,000 a day · planned" },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const hero = sampleImages[3]; // the square sample reads best as a product shot
  const location = useLocation();
  const deepLink = (location.state as { scrollTo?: string } | null)?.scrollTo;

  /**
   * The Nav deep-links to a section from other pages via router state. The
   * layout below the fold isn't final until the sample images have settled
   * their boxes, so the glide waits until the section's absolute position
   * is stable for a couple of consecutive frames — otherwise the target is
   * computed against a half-built layout and the glide lands short. A cap
   * is the safety net: if the layout never stabilises (slow network),
   * glide to where the section is by then anyway.
   */
  useEffect(() => {
    if (!deepLink) return;
    let raf = 0;
    let lastTop = 0;
    let stable = 0;

    const glide = () => lenis.scrollTo(`#${deepLink}`);

    const tick = () => {
      const el = document.getElementById(deepLink);
      if (!el) {
        glide();
        return;
      }
      const top = Math.round(el.getBoundingClientRect().top + window.scrollY);
      if (Math.abs(top - lastTop) < 2) {
        stable += 1;
        if (stable >= 2) {
          glide();
          return;
        }
      } else {
        lastTop = top;
        stable = 0;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    const cap = setTimeout(glide, 1200);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(cap);
    };
  }, [deepLink]);

  return (
    <div className="stage-light relative min-h-dvh">
      <span className="grain-overlay" aria-hidden="true" />
      <Nav />

      <main>
        {/* ── Hero ─────────────────────────────────────── */}
        <section aria-labelledby="hero-heading" className="mx-auto w-full max-w-6xl px-5 pb-20 pt-14 sm:px-8 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="animate-rise">
              <p className="text-kicker uppercase text-iris-300">Text to image · free to start</p>
              <h1 id="hero-heading" className="mt-3 font-display text-display text-ink">
                Type it. Frame it. Download it.
              </h1>
              <p className="measure mt-5 text-lead text-ink-muted">
                Img-Gene turns a sentence into a {FREE_LIMITS.resolution} PNG in about fifteen
                seconds. No card, no install — the first {FREE_LIMITS.perDay} images every day are on
                the house, and the meter is on the page when you hit it.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {isAuthenticated ? (
                  <LinkButton to="/home" size="lg">
                    Open the studio
                  </LinkButton>
                ) : (
                  <LinkButton to="/signup" size="lg">
                    Start free
                  </LinkButton>
                )}
                {!isAuthenticated && (
                  <Link
                    to="/login"
                    className="font-medium text-ink-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
                  >
                    Already registered? Sign in
                  </Link>
                )}
              </div>

              <p className="mt-5 text-sm text-ink-faint">
                {FREE_LIMITS.perDay} images a day, {FREE_LIMITS.perMinute} a minute — enforced on the
                server, not in the UI.
              </p>
            </div>

            <figure className="animate-fade relative mx-auto w-full max-w-[26rem]" aria-label="Example output">
              <div className="panel relative overflow-hidden">
                <div className="relative bg-surface-raised/40 p-5">
                  <Viewfinder />
                  <img
                    src={hero.src}
                    alt={hero.alt}
                    width={hero.width}
                    height={hero.height}
                    className="mx-auto w-auto max-w-full rounded-[0.75rem] border border-line object-contain shadow-panel"
                  />
                </div>
                <figcaption className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line px-5 py-3 text-xs text-ink-muted">
                  <span className="text-ink-faint">Frame</span>
                  <span className="font-medium tabular-nums text-ink">
                    {hero.width}×{hero.height}
                  </span>
                  <span aria-hidden="true" className="ml-1 text-line-strong">·</span>
                  <span className="font-medium text-ink">PNG, no watermark</span>
                </figcaption>
              </div>
            </figure>
          </div>
        </section>

        {/* ── How it works ─────────────────────────────── */}
        <section id="how" aria-labelledby="how-heading" className="scroll-mt-20 border-t border-line bg-surface/40">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
            <p className="text-kicker uppercase text-iris-300">How it works</p>
            <h2 id="how-heading" className="mt-2 font-display text-h2 text-ink">
              Three moves, one picture
            </h2>

            <ol className="mt-9 grid gap-5 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="panel flex flex-col gap-3 p-6">
                  <span className="grid size-10 place-items-center rounded-full border border-iris-500/40 bg-iris-900 font-display text-sm font-bold text-iris-200">
                    {index + 1}
                  </span>
                  <h3 className="font-display text-h3 text-ink">{step.title}</h3>
                  <p className="text-ink-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Gallery ──────────────────────────────────── */}
        <section id="gallery" aria-labelledby="gallery-heading" className="scroll-mt-20 border-t border-line">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-kicker uppercase text-iris-300">Sample gallery</p>
                <h2 id="gallery-heading" className="mt-2 font-display text-h2 text-ink">
                  What the lens makes
                </h2>
                <p className="measure mt-3 text-ink-muted">
                  Six real outputs from the model. Sizes are the files&apos; own dimensions — the
                  generator produces square frames around the same content.
                </p>
              </div>
              <Link
                to={isAuthenticated ? "/home" : "/signup"}
                className="font-medium text-iris-200 underline decoration-iris-500/50 underline-offset-4 transition-colors hover:text-iris-300 hover:decoration-iris-400"
              >
                Make one of your own
              </Link>
            </div>

            <div className="rail mt-9" role="list" aria-label="Generated samples, scroll horizontally">
              {sampleImages.map((sample, index) => (
                <figure
                  key={sample.src}
                  role="listitem"
                  className="panel w-[15.5rem] shrink-0 overflow-hidden sm:w-[17rem]"
                >
                  <div className="flex aspect-square items-center justify-center bg-surface-raised/40 p-4">
                    <img
                      src={sample.src}
                      alt={`${sample.alt} (sample ${index + 1} of ${sampleImages.length})`}
                      width={sample.width}
                      height={sample.height}
                      loading="lazy"
                      className="max-h-full max-w-full rounded-[0.625rem] border border-line object-contain"
                    />
                  </div>
                  <figcaption className="flex items-baseline justify-between border-t border-line px-4 py-2.5 text-xs text-ink-muted">
                    <span className="font-medium text-ink">Sample {index + 1}</span>
                    <span className="tabular-nums">
                      {sample.width} × {sample.height}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ─────────────────────────────────── */}
        <section aria-labelledby="features-heading" className="border-t border-line bg-surface/40">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
            <p className="text-kicker uppercase text-iris-300">What you get</p>
            <h2 id="features-heading" className="mt-2 font-display text-h2 text-ink">
              The fine print, up front
            </h2>

            <div className="mt-9 grid gap-5 sm:grid-cols-2">
              {features.map((feature) => (
                <article key={feature.title} className="panel p-6">
                  <h3 className="font-display text-h3 text-ink">{feature.title}</h3>
                  <p className="mt-2.5 text-ink-muted">{feature.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Pricing teaser ───────────────────────────── */}
        <section aria-labelledby="teaser-heading" className="border-t border-line">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="text-kicker uppercase text-iris-300">Pricing</p>
                <h2 id="teaser-heading" className="mt-2 font-display text-h2 text-ink">
                  Free is the real plan. The rest is the roadmap.
                </h2>
                <p className="measure mt-4 text-ink-muted">
                  Free is what the server enforces today. Pro and Premium are published so you can
                  see where the headroom goes — neither one is purchasable yet, and nothing on the
                  page will charge you.
                </p>
                <Link
                  to="/pricing"
                  className="mt-6 inline-flex h-11 items-center gap-2 rounded-control border border-line-strong px-4 font-medium text-ink transition-colors duration-200 hover:border-iris-500 hover:text-iris-200"
                >
                  See the full plans
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" className="size-4 stroke-current">
                    <path d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </Link>
              </div>

              <ul className="flex flex-col gap-3">
                {teaserPlans.map((plan) => (
                  <li
                    key={plan.name}
                    className="panel flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <span className="font-display text-lg font-bold text-ink">{plan.name}</span>
                    <span className="text-sm text-ink-muted">{plan.detail}</span>
                    <span className="font-display text-lg font-bold tabular-nums text-ink">
                      {plan.price}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <Wordmark />
          <p className="max-w-md text-sm text-ink-faint">
            Images are generated by a Flux model on Cloudflare. Prompts are not retained, images
            live in your tab, and nothing here trains on your work.
          </p>
          <Link
            to={isAuthenticated ? "/home" : "/signup"}
            className="text-sm font-medium text-iris-200 underline decoration-iris-500/50 underline-offset-4 hover:text-iris-300"
          >
            {isAuthenticated ? "Open the studio" : "Start free"}
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
