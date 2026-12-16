import Viewfinder from "./Viewfinder";
import { sampleImages } from "../lib/sampleImages";

type Props = {
  /** Index into the bundled sample set; the aside is the proof, and it has to be real. */
  sampleIndex: number;
  caption: string;
  points: string[];
};

/**
 * The rail beside the auth forms: one real output, framed like the stage frames results,
 * with the claims the page is allowed to make underneath it.
 */
const AuthAside = ({ sampleIndex, caption, points }: Props) => {
  const sample = sampleImages[sampleIndex];

  return (
    <aside aria-label="What the free plan delivers" className="hidden lg:block">
      <figure className="panel relative overflow-hidden">
        <div className="relative bg-surface-raised/40 p-5">
          <Viewfinder />
          <img
            src={sample.src}
            alt={sample.alt}
            width={sample.width}
            height={sample.height}
            loading="lazy"
            className="mx-auto w-auto max-w-full rounded-[0.75rem] border border-line object-contain shadow-panel"
          />
        </div>
        <figcaption className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line px-5 py-3 text-xs text-ink-muted">
          <span className="text-ink-faint">Frame</span>
          <span className="font-medium tabular-nums text-ink">
            {sample.width}×{sample.height}
          </span>
          <span aria-hidden="true" className="ml-1 text-line-strong">
            ·
          </span>
          <span className="font-medium text-ink">{caption}</span>
        </figcaption>
      </figure>

      <ul className="mt-5 flex flex-col gap-3">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-sm text-ink-muted">
            <span
              aria-hidden="true"
              className="mt-[0.45rem] size-2 shrink-0 rounded-full border border-iris-400/60 bg-iris-900"
            />
            {point}
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default AuthAside;
