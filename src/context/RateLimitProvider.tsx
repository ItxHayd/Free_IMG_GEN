import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

type RateLimitValue = {
  isRateLimited: boolean;
  /** Whole seconds until the server window is expected to accept another request. */
  secondsLeft: number;
  /** How long the window was when it tripped, for the headline copy. */
  windowSeconds: number;
  trip: (retryAfterSeconds: number) => void;
  reset: () => void;
};

const RateLimitContext = createContext<RateLimitValue | undefined>(undefined);

type Props = { children: ReactNode };

/**
 * Tracks the server's 429 rather than guessing at it. The countdown is derived from the
 * `Retry-After` the backend sends, and clears itself when that window passes so the
 * composer becomes usable again without a reload.
 */
export const RateLimitProvider = ({ children }: Props) => {
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const [windowSeconds, setWindowSeconds] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const secondsLeft = retryAt ? Math.max(0, Math.ceil((retryAt - now) / 1000)) : 0;
  const isRateLimited = secondsLeft > 0;

  useEffect(() => {
    if (!retryAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [retryAt]);

  useEffect(() => {
    if (retryAt && secondsLeft === 0) setRetryAt(null);
  }, [retryAt, secondsLeft]);

  const trip = useCallback((retryAfterSeconds: number) => {
    const safe = Math.max(1, Math.round(retryAfterSeconds));
    setWindowSeconds(safe);
    setNow(Date.now());
    setRetryAt(Date.now() + safe * 1000);
  }, []);

  const reset = useCallback(() => {
    setRetryAt(null);
    setWindowSeconds(0);
  }, []);

  const value = useMemo(
    () => ({ isRateLimited, secondsLeft, windowSeconds, trip, reset }),
    [isRateLimited, secondsLeft, windowSeconds, trip, reset],
  );

  return <RateLimitContext.Provider value={value}>{children}</RateLimitContext.Provider>;
};

export const useRateLimit = () => {
  const context = useContext(RateLimitContext);
  if (!context) throw new Error("useRateLimit must be used within RateLimitProvider");
  return context;
};
