/**
 * Frontend configuration. `VITE_CLINET_ID` is the misspelled key already present in this
 * project's `.env`; `VITE_CLIENT_ID` is the spelling to move to. Both are read so either works.
 */
const env = import.meta.env;

export const GOOGLE_CLIENT_ID: string | undefined =
  env.VITE_CLIENT_ID ?? env.VITE_CLINET_ID;

export const API_BASE_URL: string = env.VITE_API_URL ?? "http://localhost:5001/api";

/** Free-tier numbers, mirrored from the backend so copy and enforcement agree. */
export const FREE_LIMITS = {
  perDay: 30,
  perMinute: 5,
  resolution: "1024 × 1024",
} as const;
