import { NavLink } from "react-router-dom";
import Wordmark from "./Wordmark";
import { useGeneration } from "../context/GenerationProvider";
import { useAuth } from "../context/AuthProvider";
import { cn } from "../utils/cn";

type Props = { onNavigate?: () => void };

const linkBase =
  "group relative flex h-11 items-center gap-3 rounded-control px-3 text-[0.95rem] font-medium " +
  "transition-colors duration-200";

const icon = "size-[18px] shrink-0 stroke-current";

const SideBar = ({ onNavigate }: Props) => {
  const { images } = useGeneration();
  const { user, signOut } = useAuth();

  const initial = (user?.username || user?.email || "Y").trim().charAt(0).toUpperCase();

  return (
    <nav aria-label="Workspace" className="flex h-full flex-col gap-1 p-4">
      <Wordmark className="mb-6 px-1" markClassName="size-9" />

      <NavLink
        to="/home"
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            linkBase,
            isActive
              ? "bg-surface-raised text-ink shadow-lift"
              : "text-ink-muted hover:bg-surface-raised/60 hover:text-ink",
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-iris-500"
              />
            )}
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" className={icon}>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 3v6.5M20.2 9.5l-6 2.2M17 20l-3.6-5.4M7 20l3.6-5.4M3.8 9.5l6 2.2" />
            </svg>
            Current
          </>
        )}
      </NavLink>

      <NavLink
        to="/history"
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            linkBase,
            isActive
              ? "bg-surface-raised text-ink shadow-lift"
              : "text-ink-muted hover:bg-surface-raised/60 hover:text-ink",
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-iris-500"
              />
            )}
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" className={icon}>
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <path d="M3 15.5l4.2-4.2 4.3 4.3M14 14l2-2 5 5" />
              <circle cx="9" cy="9" r="1.4" />
            </svg>
            History
            <span
              className={cn(
                "ml-auto rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums transition-colors",
                images.length
                  ? "bg-iris-900 text-iris-200"
                  : "bg-surface-raised text-ink-muted",
              )}
            >
              {images.length}
            </span>
          </>
        )}
      </NavLink>

      <NavLink
        to="/pricing"
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            linkBase,
            isActive
              ? "bg-surface-raised text-ink shadow-lift"
              : "text-ink-muted hover:bg-surface-raised/60 hover:text-ink",
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-iris-500"
              />
            )}
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" className={icon}>
              <path d="M20.5 12.5L12.5 4.5H5v7.5l8 8z" />
              <circle cx="8.6" cy="8.6" r="1.5" />
            </svg>
            Pricing
          </>
        )}
      </NavLink>

      <div className="mt-auto rounded-card border border-line bg-surface-raised/60 p-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-iris-900 font-display text-sm font-bold text-iris-200">
            {initial}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-ink">
              {user?.username ?? "Signed in"}
            </span>
            <span className="block truncate text-xs text-ink-muted">{user?.email ?? "Session active"}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            signOut();
            onNavigate?.();
          }}
          className={cn(linkBase, "mt-2 w-full text-ink-muted hover:bg-danger/10 hover:text-danger")}
        >
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" className={icon}>
            <path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3" />
            <path d="M10 8l-4 4 4 4M6 12h10" />
          </svg>
          Sign out
        </button>
      </div>
    </nav>
  );
};

export default SideBar;
