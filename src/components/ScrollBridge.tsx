import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { lenis } from "../lib/lenis";

/**
 * Pathless layout that owns window-scroll position across route changes:
 * `reset()` syncs Lenis with the current scroll value (so a scroll animation
 * started on the previous page doesn't keep heading to its old target after
 * the DOM swaps), then the new page starts at the top.
 */
const ScrollBridge = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    lenis.reset();
    lenis.scrollTo(0, { immediate: true });
  }, [pathname]);

  return <Outlet />;
};

export default ScrollBridge;
