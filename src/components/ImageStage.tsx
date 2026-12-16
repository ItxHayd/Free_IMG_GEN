import { useEffect, useState } from "react";
import BrandMark from "./BrandMark";
import Viewfinder from "./Viewfinder";
import { Button } from "./Button";
import type { GeneratedImage } from "../context/GenerationProvider";
import { cn } from "../utils/cn";

export type StageStatus = "idle" | "generating" | "ready" | "error";

type Props = {
  status: StageStatus;
  image: GeneratedImage | null;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
};

const statusLines = [
  "Reading the prompt",
  "Choosing a composition",
  "Rendering at 1024 × 1024",
  "Final pass",
];

function formatBytes(bytes: number) {
  if (!bytes) return "pending";
  const mb = bytes / 1_048_576;
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function timestamp(created: number) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(created);
}

/**
 * The one place a picture is presented. Four real states, and a Download control that only
 * exists when there is actually an image to download.
 */
const ImageStage = ({ status, image, error, onRetry, className }: Props) => {
  const [lineIndex, setLineIndex] = useState(0);

  // Status copy advances on its own timer; the ring is the animation.
  useEffect(() => {
    if (status !== "generating") return;
    setLineIndex(0);
    const timer = window.setInterval(
      () => setLineIndex((index) => (index + 1) % statusLines.length),
      1400,
    );
    return () => window.clearInterval(timer);
  }, [status]);

  const isFrame = status === "generating" || status === "ready";

  return (
    <section
      aria-label="Image result"
      aria-busy={status === "generating" || undefined}
      className={cn("panel flex min-h-[22rem] flex-col overflow-hidden", className)}
    >
      <div
        className={cn(
          "relative flex flex-1 items-center justify-center p-5",
          status === "ready" ? "bg-canvas/60" : "bg-surface-raised/40",
        )}
      >
        {status === "idle" && (
          <div className="max-w-[26rem] text-center">
            <BrandMark className="mx-auto size-12 text-iris-700" />
            <h3 className="mt-4 font-display text-h3 text-ink">Nothing framed yet</h3>
            <p className="mt-2 text-ink-muted">
              Write what you want to see, then send it to the lens. The result lands here with its
              real dimensions and a download link.
            </p>
          </div>
        )}

        {status === "generating" && (
          <div className="flex flex-col items-center gap-5 py-6 text-center">
            <BrandMark spinning className="size-20 text-iris-500" />
            <div>
              <p className="font-display text-h3 text-ink">{statusLines[lineIndex]}…</p>
              <p className="mt-1.5 text-sm text-ink-muted">
                Usually 5–20 seconds. This tab keeps the result even if you switch views.
              </p>
            </div>
            <div className="h-1 w-56 max-w-full overflow-hidden rounded-full bg-surface-raised">
              <div className="animate-shimmer h-full w-2/3 rounded-full bg-iris-500/70" />
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="max-w-[26rem] text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-danger/12 text-danger">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" className="size-6 stroke-current">
                <path d="M12 4.5l8.5 15h-17z" />
                <path d="M12 10v4.2M12 17.2v.1" />
              </svg>
            </span>
            <h3 className="mt-4 font-display text-h3 text-ink">No image this time</h3>
            <p className="mt-2 text-ink-muted">
              {error ?? "The model did not answer. Your prompt is still here."}
            </p>
            {onRetry && (
              <Button variant="ghost" size="sm" className="mt-4" onClick={onRetry}>
                Try again
              </Button>
            )}
          </div>
        )}

        {status === "ready" && image && (
          <figure className="relative w-full max-w-[30rem]">
            <Viewfinder className="m-[-0.6rem]" />
            <img
              src={image.url}
              alt={image.prompt.slice(0, 160)}
              width={image.width || 1024}
              height={image.height || 1024}
              className="animate-fade w-full rounded-[0.75rem] border border-line object-contain shadow-panel"
            />
          </figure>
        )}
      </div>

      {/* Metadata strip: what the camera would report about the shot. */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line px-5 py-3.5 text-xs text-ink-muted">
        <span
          className={cn(
            "mr-1 inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-semibold",
            status === "ready" && "bg-success/12 text-success",
            status === "generating" && "bg-iris-900 text-iris-200",
            status === "error" && "bg-danger/12 text-danger",
            status === "idle" && "bg-surface-raised",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              status === "ready" && "bg-success",
              status === "generating" && "animate-shimmer bg-iris-400",
              status === "error" && "bg-danger",
              status === "idle" && "bg-line-strong",
            )}
          />
          {status === "ready"
            ? "Ready"
            : status === "generating"
              ? "Exposing"
              : status === "error"
                ? "Failed"
                : "Standby"}
        </span>

        <Meta label="Size" value={isFrame && image ? `${image.width}×${image.height}` : "1024×1024"} />
        <Meta label="Weight" value={image ? formatBytes(image.bytes) : "—"} />
        <Meta label="Made" value={image ? timestamp(image.createdAt) : "—"} />

        {status === "ready" && image && (
          <a
            href={image.url}
            download={`img-gene-${image.id}.png`}
            className="ml-auto inline-flex h-9 items-center gap-2 rounded-control cta-fill border border-iris-400/35 px-3.5 text-sm font-semibold text-white shadow-iris transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[.97]"
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" className="size-4 stroke-current">
              <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />
            </svg>
            Download PNG
          </a>
        )}
      </div>
    </section>
  );
};

const Meta = ({ label, value }: { label: string; value: string }) => (
  <span className="inline-flex items-baseline gap-1.5">
    <span className="text-ink-faint">{label}</span>
    <span className="font-medium tabular-nums text-ink">{value}</span>
    <span aria-hidden="true" className="ml-1 text-line-strong">
      ·
    </span>
  </span>
);

export default ImageStage;
