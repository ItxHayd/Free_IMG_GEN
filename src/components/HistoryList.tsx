import { Link } from "react-router-dom";
import { useGeneration, type GeneratedImage } from "../context/GenerationProvider";
import { cn } from "../utils/cn";

function clockTime(created: number) {
  return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(created);
}

function weight(bytes: number) {
  const mb = bytes / 1_048_576;
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const actionClass =
  "inline-flex h-9 items-center gap-1.5 rounded-control border border-line-strong px-3 text-sm " +
  "font-medium text-ink-muted transition-colors duration-200 hover:border-iris-500 hover:text-ink " +
  "active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris-500";

/**
 * Everything generated since the tab opened. Deliberately a list, not a gallery: the prompt
 * is the useful part of a past image, so it gets more room than the thumbnail.
 */
const HistoryList = ({ onJumpToComposer }: { onJumpToComposer?: () => void }) => {
  const { images, reuse, removeImage, clear } = useGeneration();

  if (!images.length) {
    return (
      <div className="panel flex flex-col items-start gap-4 p-8">
        <div>
          <h2 className="font-display text-h2 text-ink">Nothing in the roll yet</h2>
          <p className="measure mt-2 text-ink-muted">
            History lives in this browser tab, not on a server. Anything you generate here shows up
            in this list until you close the tab — so download what you want to keep.
          </p>
        </div>
        <Link
          to="/home"
          onClick={onJumpToComposer}
          className="inline-flex h-12 items-center rounded-control cta-fill border border-iris-400/35 px-5 font-semibold text-white shadow-iris transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[.97]"
        >
          Back to the composer
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">
          <span className="font-semibold tabular-nums text-ink">{images.length}</span> image
          {images.length === 1 ? "" : "s"} in this session
        </p>
        <button type="button" onClick={clear} className={actionClass}>
          Clear roll
        </button>
      </div>

      <ul className="flex flex-col gap-3">
        {images.map((image, index) => (
          <HistoryRow
            key={image.id}
            image={image}
            position={index}
            onReuse={() => {
              reuse(image);
              onJumpToComposer?.();
            }}
            onRemove={() => removeImage(image.id)}
          />
        ))}
      </ul>
    </div>
  );
};

type RowProps = {
  image: GeneratedImage;
  position: number;
  onReuse: () => void;
  onRemove: () => void;
};

const HistoryRow = ({ image, position, onReuse, onRemove }: RowProps) => (
  <li className="panel animate-rise flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
    <span className="w-6 shrink-0 self-start pt-1 text-right font-display text-sm tabular-nums text-ink-faint">
      {position + 1}
    </span>

    <img
      src={image.url}
      alt={image.prompt.slice(0, 140)}
      width={image.width || 1024}
      height={image.height || 1024}
      loading="lazy"
      className="size-24 shrink-0 rounded-[0.75rem] border border-line bg-canvas object-cover"
    />

    <div className="min-w-0 flex-1">
      <p className="line-clamp-2 text-ink">{image.prompt}</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums text-ink-muted">
        <span>
          {image.width || 1024}×{image.height || 1024}
        </span>
        <Dot />
        <span>{weight(image.bytes)}</span>
        <Dot />
        <span>{clockTime(image.createdAt)}</span>
      </p>
    </div>

    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <a href={image.url} download={`img-gene-${image.id}.png`} className={actionClass}>
        <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" className={cn("size-4 stroke-current")}>
          <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />
        </svg>
        PNG
      </a>
      <button type="button" onClick={onReuse} className={actionClass}>
        Reuse prompt
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove image from ${clockTime(image.createdAt)}`}
        className={cn(actionClass, "hover:border-danger hover:text-danger")}
      >
        <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" className="size-4 stroke-current">
          <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />
        </svg>
      </button>
    </div>
  </li>
);

const Dot = () => (
  <span aria-hidden="true" className="text-line-strong">
    ·
  </span>
);

export default HistoryList;
