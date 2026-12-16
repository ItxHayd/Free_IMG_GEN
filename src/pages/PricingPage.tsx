import { Link } from "react-router-dom";
import Nav from "../components/Nav";
import PricingCard, { type Plan } from "../components/PricingCard";
import { useAuth } from "../context/AuthProvider";

const plans: Plan[] = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    allowance: "30 a day",
    summary: "The plan running today. Enough for a working session without watching a meter.",
    features: [
      "30 images a day, 5 a minute",
      "1024 × 1024 PNG, downloaded straight from your browser",
      "Session history with one-click prompt reuse",
      "Email or Google sign-in, no card",
    ],
    state: "current",
  },
  {
    name: "Pro",
    price: "$12",
    cadence: "/ month",
    allowance: "250 a day",
    summary: "For people who generate daily and hit the per-minute window more than the daily one.",
    features: [
      "250 images a day, 10 a minute",
      "Everything in Free",
      "Queued ahead of free traffic",
      "Longer session history",
    ],
    state: "planned",
    featured: true,
  },
  {
    name: "Premium",
    price: "$39",
    cadence: "/ month",
    allowance: "1,000 a day",
    summary: "Volume work: concepts, variants and decks where one prompt is never the last one.",
    features: [
      "1,000 images a day, 20 a minute",
      "Everything in Pro",
      "Four variants per prompt",
      "Prompt presets you can save",
    ],
    state: "planned",
  },
];

const shared = [
  "The same Flux model on every plan — a paid tier buys headroom, not better pictures.",
  "Full-resolution PNG output, no watermark and no reduced-quality mode.",
  "No training on your prompts, and no images kept on our servers after you close the tab.",
];

const PricingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="stage-light relative min-h-dvh">
      <span className="grain-overlay" aria-hidden="true" />
      <Nav />

      <main className="mx-auto w-full max-w-6xl px-5 pb-24 pt-12 sm:px-8 lg:pt-16">
        <header className="max-w-3xl">
          <p className="text-kicker uppercase text-iris-300">Pricing</p>
          <h1 className="mt-2 font-display text-display text-ink">
            One plan works today. Two more are on the way.
          </h1>
          <p className="measure mt-4 text-lead text-ink-muted">
            Free is the plan that is actually live, and its limits are the ones the server enforces.
            Pro and Premium are shown here so you can see where the product is going — they are not
            purchasable yet, and nothing charges you.
          </p>
        </header>

        <div className="mt-10 grid items-start gap-5 lg:mt-14 lg:grid-cols-3">
          {plans.map((plan) => (
            <PricingCard key={plan.name} plan={plan} signedIn={isAuthenticated} />
          ))}
        </div>

        <section aria-labelledby="same-every-plan" className="panel mt-6 grid gap-6 p-6 lg:mt-8">
          <h2 id="same-every-plan" className="font-display text-h3 text-ink">
            The same on every plan
          </h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {shared.map((item) => (
              <li key={item} className="text-ink-muted">
                <span aria-hidden="true" className="mb-2 block h-px w-8 bg-iris-500" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="why-limits"
          className="measure mt-14 border-t border-line pt-10"
        >
          <h2 id="why-limits" className="font-display text-h2 text-ink">
            Why the free tier has a real ceiling
          </h2>
          <p className="mt-4 text-ink-muted">
            Inference costs money per image. A free tier with no limit is a promise that gets walked
            back the month the bill arrives, so the limit is published up front and enforced
            server-side — the countdown you see when you hit it is the same window the API uses.
          </p>
          <p className="mt-4 text-ink-muted">
            When you hit it, the prompt stays on the page. You wait, press generate again, and pick up
            where you left off.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/home"
                className="inline-flex h-12 items-center rounded-control cta-fill border border-iris-400/35 px-5 font-semibold text-white shadow-iris transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[.97]"
              >
                Back to the studio
              </Link>
            ) : (
              <Link
                to="/signup"
                className="inline-flex h-12 items-center rounded-control cta-fill border border-iris-400/35 px-5 font-semibold text-white shadow-iris transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[.97]"
              >
                Start on Free
              </Link>
            )}
            <a
              href="mailto:hello@img-gene.app?subject=Question%20about%20Img-Gene%20plans"
              className="inline-flex h-12 items-center rounded-control border border-line-strong px-5 font-semibold text-ink transition-colors duration-200 hover:border-iris-500"
            >
              Ask about a plan
            </a>
          </div>
        </section>
      </main>
    </div>
  );
};

export default PricingPage;
