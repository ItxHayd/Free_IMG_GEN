import { cn } from "../utils/cn";

type Props = {
  className?: string;
  /** Bracket colour class; defaults to the brand iris. */
  tone?: string;
};

const corners = [
  "left-0 top-0 border-l-2 border-t-2",
  "right-0 top-0 border-r-2 border-t-2",
  "left-0 bottom-0 border-l-2 border-b-2",
  "right-0 bottom-0 border-r-2 border-b-2",
];

/** How Img-Gene presents a picture: the framing marks of a viewfinder. */
const Viewfinder = ({ className, tone = "border-iris-400/70" }: Props) => (
  <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)}>
    {corners.map((corner) => (
      <span
        key={corner}
        className={cn("absolute size-4 rounded-[3px] transition-colors duration-200", corner, tone)}
      />
    ))}
  </span>
);

export default Viewfinder;
