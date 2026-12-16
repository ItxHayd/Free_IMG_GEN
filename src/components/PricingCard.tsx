import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "./Button";
import { cn } from "../utils/cn";

export type Plan = {
  name: string;
  price: string;
  cadence: string;
  allowance: string;
  summary: string;
  features: string[];
  state: "current" | "planned";
  featured?: boolean;
};

type Props = { plan: Plan; signedIn: boolean };

const Tick = ({ children }: { children: ReactNode }) => (
  <li className="flex items-start gap-2.5">
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="mt-1 size-4 shrink-0 stroke-current text-success"
      fill="none"
      strokeWidth="2.2"
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
    <span className="text-ink-muted">{children}</span>
  </li>
);

const PricingCard = ({ plan, signedIn }: Props) => {
  const isCurrent = plan.state === "current";

  return (
    <article
      className={cn(
        "panel relative flex flex-col p-6",
        plan.featured && "border-iris-500/55 shadow-iris",
      )}
    >
      {plan.featured && (
        <span className="absolute -top-3 left-6 rounded-full border border-iris-500/60 bg-canvas px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-iris-200">
          Most headroom
        </span>
      )}

      <header className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-h3 text-ink">{plan.name}</h3>
        <p className="text-right">
          <span className="font-display text-2xl font-bold tabular-nums text-ink">{plan.price}</span>
          <span className="ml-1 text-sm text-ink-muted">{plan.cadence}</span>
        </p>
      </header>

      <p className="mt-3 text-ink-muted">{plan.summary}</p>

      <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-surface-raised px-3 py-1.5 text-sm">
        <span className="font-semibold tabular-nums text-ink">{plan.allowance}</span>
        <span className="text-ink-muted">images</span>
      </p>

      <ul className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5 text-[0.95rem]">
        {plan.features.map((feature) => (
          <Tick key={feature}>{feature}</Tick>
        ))}
      </ul>

      <div className="mt-6 flex flex-col gap-2">
        {isCurrent ? (
          signedIn ? (
            <Link
              to="/home"
              className="inline-flex h-12 items-center justify-center rounded-control cta-fill border border-iris-400/35 font-semibold text-white shadow-iris transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[.97]"
            >
              Start generating
            </Link>
          ) : (
            <Link
              to="/signup"
              className="inline-flex h-12 items-center justify-center rounded-control cta-fill border border-iris-400/35 font-semibold text-white shadow-iris transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[.97]"
            >
              Create a free account
            </Link>
          )
        ) : (
          <>
            <Button disabled block>
              Billing not open yet
            </Button>
            <a
              href="mailto:hello@img-gene.app?subject=Notify%20me%20when%20paid%20plans%20open"
              className="text-sm text-iris-200 underline decoration-iris-500/50 underline-offset-4 transition-colors hover:text-iris-300 hover:decoration-iris-400"
            >
              Tell me when this opens
            </a>
          </>
        )}
      </div>
    </article>
  );
};

export default PricingCard;
