import Lenis from "lenis";

/**
 * The single Lenis instance that smooths window scrolling app-wide.
 *
 * - `autoRaf`: the library drives its own `requestAnimationFrame` loop, so no
 *   manual `raf()` pumping is needed anywhere.
 * - `stopInertiaOnNavigate`: client-side link clicks cancel in-flight wheel
 *   inertia, so a router transition starts from the current position instead
 *   of riding out the momentum first.
 * - `respectReducedMotion` is on by default: users who prefer reduced motion
 *   get 1:1 scrolling and instant programmatic scrolls.
 */
export const lenis = new Lenis({
  autoRaf: true,
  duration: 1.1,
  lerp: 0.09,
  wheelMultiplier: 1.2,
  stopInertiaOnNavigate: true,
});
