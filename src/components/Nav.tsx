import { useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Wordmark from "./Wordmark";
import { LinkButton } from "./Button";
import { useAuth } from "../context/AuthProvider";
import { cn } from "../utils/cn";
import { lenis } from "../lib/lenis";

const sectionLinks = [
  { label: "How it works", target: "how" },
  { label: "Gallery", target: "gallery" },
];

/** Shared pill style for the section and pricing links. */
const navItemClass =
  "rounded-control px-3 py-2 text-[0.95rem] font-medium text-ink-muted transition-colors duration-200 hover:bg-surface-raised/60 hover:text-ink";

/** Marketing header. Used on public pages; the workspace uses the sidebar instead. */
const Nav = () => {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  /**
   * On the landing page the section is on this document, so Lenis glides to
   * it. From anywhere else, deep-link to the landing and let it scroll on
   * mount (LandingPage reads `location.state.scrollTo`).
   */
  const goToSection = (target: string) => {
    if (pathname === "/") {
      lenis.scrollTo(`#${target}`);
    } else {
      navigate("/", { state: { scrollTo: target } });
    }
  };

  /** The logo lands on the top of the page — in place when on the landing, via router otherwise. */
  const goToTop = (event: MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      event.preventDefault();
      lenis.scrollTo(0);
    }
  };

  const mobileItemClass =
    "w-full cursor-pointer border-b border-line/60 py-3 text-left font-medium text-ink last:border-0";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-line/70 bg-canvas/80 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-5 sm:px-8">
        <Link to="/" aria-label="Img-Gene home" className="shrink-0" onClick={goToTop}>
          <Wordmark />
        </Link>

        <nav aria-label="Sections" className="ml-8 hidden items-center gap-1 md:flex">
          {sectionLinks.map(({ label, target }) => (
            <button
              key={target}
              type="button"
              onClick={() => goToSection(target)}
              className={cn("cursor-pointer", navItemClass)}
            >
              {label}
            </button>
          ))}
          <Link to="/pricing" className={navItemClass}>
            Pricing
          </Link>
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <LinkButton to="/home" size="sm">
              Open studio
            </LinkButton>
          ) : (
            <>
              <LinkButton to="/login" variant="quiet" size="sm">
                Sign in
              </LinkButton>
              <LinkButton to="/signup" size="sm">
                Start free
              </LinkButton>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="marketing-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto grid size-11 cursor-pointer place-items-center rounded-control border border-line-strong text-ink transition-colors hover:border-iris-500 md:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" className="size-5 stroke-current">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
          </svg>
        </button>
      </div>

      {open && (
        <div
          id="marketing-menu"
          className="animate-fade border-t border-line bg-surface px-5 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Sections" className="flex flex-col">
            {sectionLinks.map(({ label, target }) => (
              <button
                key={target}
                type="button"
                onClick={() => {
                  goToSection(target);
                  setOpen(false);
                }}
                className={mobileItemClass}
              >
                {label}
              </button>
            ))}
            <Link to="/pricing" onClick={() => setOpen(false)} className={mobileItemClass}>
              Pricing
            </Link>
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            {isAuthenticated ? (
              <LinkButton to="/home" block onClick={() => setOpen(false)}>
                Open studio
              </LinkButton>
            ) : (
              <>
                <LinkButton to="/signup" block onClick={() => setOpen(false)}>
                  Start free
                </LinkButton>
                <LinkButton
                  to="/login"
                  variant="ghost"
                  block
                  onClick={() => setOpen(false)}
                >
                  Sign in
                </LinkButton>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Nav;
