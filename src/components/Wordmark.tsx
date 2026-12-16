import BrandMark from "./BrandMark";
import { cn } from "../utils/cn";

type Props = {
  className?: string;
  markClassName?: string;
  /** Set false where the logo alone carries the brand. */
  showLabel?: boolean;
  spinning?: boolean;
};

const Wordmark = ({ className, markClassName, showLabel = true, spinning = false }: Props) => (
  <span className={cn("inline-flex items-center gap-2.5", className)}>
    <BrandMark className={cn("size-8 shrink-0 text-iris-400", markClassName)} spinning={spinning} />
    {showLabel && (
      <span className="font-display text-xl font-bold tracking-[-0.03em] text-ink">
        Img-Gene
      </span>
    )}
  </span>
);

export default Wordmark;
