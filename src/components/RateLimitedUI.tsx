import { Link } from "react-router-dom";
import { useRateLimit } from "../context/RateLimitProvider";

function formatRemaining(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes <= 0) return `${rest} second${rest === 1 ? "" : "s"}`;
  return `${minutes}m ${rest.toString().padStart(2, "0")}s`;
}

/**
 * Shown in place of the composer's result when the backend answers 429. The countdown
 * is the server's window, so the message matches what will actually happen.
 */
const RateLimitedUI = () => {
  const { isRateLimited, secondsLeft } = useRateLimit();

  if (!isRateLimited) return null;

  return (
    <div
      role="status"
      className="panel flex flex-col gap-4 border-warning/35 bg-warning/[0.07] p-5"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-warning/15 text-warning">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" className="size-5 stroke-current">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7.5V12l3.2 2" />
          </svg>
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-h3 text-ink">That's your window used up</h3>
          <p className="mt-1 text-ink-muted">
            Img-Gene allows a set number of images per minute and per day so one person can't take
            the whole queue.{" "}
            <span className="font-semibold tabular-nums text-ink">
              Next slot in {formatRemaining(secondsLeft)}
            </span>
            .
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pl-12">
        <Link
          to="/pricing"
          className="inline-flex h-11 items-center rounded-control cta-fill border border-iris-400/35 px-4 text-[0.95rem] font-semibold text-white shadow-iris transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[.97]"
        >
          See higher limits
        </Link>
        <span className="text-sm text-ink-muted">Or keep your prompt and wait it out.</span>
      </div>
    </div>
  );
};

export default RateLimitedUI;
