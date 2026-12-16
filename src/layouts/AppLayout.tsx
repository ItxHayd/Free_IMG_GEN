import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import SideBar from "../components/SideBar";
import Wordmark from "../components/Wordmark";
import { cn } from "../utils/cn";

const AppLayout = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="stage-light relative min-h-dvh md:grid md:grid-cols-[16.5rem_1fr]">
      <span className="grain-overlay" aria-hidden="true" />

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-canvas/85 px-4 py-3 backdrop-blur-md md:hidden">
        <Link to="/home" aria-label="Img-Gene home">
          <Wordmark />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-label="Open menu"
          className="grid size-11 cursor-pointer place-items-center rounded-control border border-line-strong text-ink transition-colors hover:border-iris-500"
        >
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" className="size-5 stroke-current">
            <path d="M4 7h16M4 12h16M4 17h10" />
          </svg>
        </button>
      </header>

      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-surface/80 md:block">
        <SideBar />
      </aside>

      <div
        className={cn("fixed inset-0 z-40 md:hidden", !open && "pointer-events-none")}
        inert={!open}
      >
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={cn(
            "absolute inset-0 cursor-pointer bg-black/65 transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 w-[84%] max-w-72 border-r border-line bg-surface shadow-panel",
            "transition-transform duration-300 ease-out",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <SideBar onNavigate={() => setOpen(false)} />
        </div>
      </div>

      <main className="min-w-0 px-4 pb-20 pt-6 sm:px-6 lg:px-10 lg:pt-10">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
