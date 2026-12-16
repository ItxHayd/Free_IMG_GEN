import { cn } from "../utils/cn";

type Props = {
  className?: string;
  /** Turns the iris blades while a generation is in flight; the ring stays still. */
  spinning?: boolean;
};

/**
 * The lens mark, vectorised from `src/assets/logo.png` so chrome never carries the
 * white plate that PNG ships with.
 */
const BrandMark = ({ className, spinning = false }: Props) => (
  <svg
    viewBox="0 0 32 32"
    aria-hidden="true"
    className={cn("size-8 text-iris-500", className)}
    fill="none"
  >
    <circle cx="16" cy="16" r="12.5" stroke="currentColor" strokeWidth="2.5" />
    <g
      className={cn(spinning && "animate-iris")}
      style={{ transformBox: "view-box", transformOrigin: "16px 16px" }}
    >
      <path
        d="M16 7.6l7.3 4.2v8.4L16 24.4l-7.3-4.2v-8.4z"
        fill="currentColor"
        opacity="0.9"
      />
    </g>
    <circle cx="16" cy="16" r="3.1" fill="var(--color-canvas)" />
    <circle cx="11.4" cy="11.6" r="1.4" fill="var(--color-aperture-400)" opacity="0.85" />
  </svg>
);

export default BrandMark;
