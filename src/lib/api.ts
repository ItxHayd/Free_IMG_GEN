import axios, { AxiosError } from "axios";
import { jwtDecode } from "jwt-decode";
import { API_BASE_URL } from "./config";

/**
 * Single HTTP client for the Express backend.
 * The Cloudflare Worker URL and its bearer token are never referenced here —
 * image generation goes through `POST /api/generate` so the secret stays server-side.
 */
const BASE_URL = API_BASE_URL;

export const TOKEN_KEY = "token";
export const USER_KEY = "user";

export const api = axios.create({
  baseURL: BASE_URL,
  // Generation is a model call; give it room without hanging forever.
  timeout: 60_000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export type SessionUser = {
  email?: string;
  username?: string;
};

export function readStoredSession(): SessionUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

/** Backend error payloads are JSON, but generation responses are blobs. */
async function messageFromBlob(blob: Blob): Promise<string | null> {
  try {
    const parsed = JSON.parse(await blob.text());
    return typeof parsed?.message === "string" ? parsed.message : null;
  } catch {
    return null;
  }
}

export type RateLimitDetail = {
  retryAfter: number;
};

export type ApiFailure = {
  message: string;
  status?: number;
  rateLimit?: RateLimitDetail;
  isOffline: boolean;
};

/** Normalises axios failures into something a component can render directly. */
export async function toApiFailure(error: unknown): Promise<ApiFailure> {
  if (error instanceof AxiosError) {
    const status = error.response?.status;

    if (!error.response) {
      return {
        message: "Can't reach the Img-Gene server. Check that the backend is running.",
        isOffline: true,
      };
    }

    const data = error.response.data;
    const text =
      typeof data === "string"
        ? data
        : data instanceof Blob
          ? ((await messageFromBlob(data)) ?? null)
          : typeof data?.message === "string"
            ? data.message
            : null;

    const retryAfter =
      data && !(data instanceof Blob) && Number.isFinite(Number(data.retryAfter))
        ? Number(data.retryAfter)
        : Number(error.response.headers?.["retry-after"]) || undefined;

    return {
      message:
        text ??
        (status === 401
          ? "Your session has expired. Log in again."
          : status === 429
            ? "You're out of generations for now. Try again shortly."
            : "Something went wrong on the way to the model. Try again."),
      status,
      rateLimit: status === 429 ? { retryAfter: retryAfter ?? 60 } : undefined,
      isOffline: false,
    };
  }

  return {
    message: error instanceof Error ? error.message : "Unexpected error.",
    isOffline: false,
  };
}

/* ── Auth ───────────────────────────────────────────────── */

type AuthResponse = {
  token: string;
  user?: SessionUser;
};

export async function login(email: string, password: string) {
  const res = await api.post<AuthResponse>("/login", { Email: email, Password: password });
  return { token: res.data.token, user: res.data.user ?? { email } };
}

export async function signup(username: string, email: string, password: string) {
  const res = await api.post<AuthResponse>("/signup", {
    Username: username,
    Email: email,
    Password: password,
  });
  // Signup hands back a session so a new account lands in the studio, not on the login page.
  return res.data?.token
    ? { token: res.data.token as string, user: res.data.user ?? { email, username } }
    : null;
}

/** Exchanges a Google ID token for our own JWT; verification happens server-side. */
export async function googleSignIn(credential: string) {
  const res = await api.post<AuthResponse>("/google", { credential });
  return {
    token: res.data.token,
    user: res.data.user ?? decodeProfile(credential),
  };
}

/** Only a fallback for the display name — trust is established by the server's token. */
function decodeProfile(credential: string): SessionUser {
  try {
    const claims = jwtDecode<{ email?: string; name?: string }>(credential);
    return { email: claims.email, username: claims.name };
  } catch {
    return {};
  }
}

/* ── Generation ─────────────────────────────────────────── */

export type GeneratedAsset = {
  blob: Blob;
  url: string;
};

export const MIN_PROMPT_LENGTH = 30;

export async function generateImage(prompt: string): Promise<GeneratedAsset> {
  const res = await api.post("/generate", { prompt }, { responseType: "blob" });
  const blob = res.data as Blob;

  // A non-image body means the Worker or the proxy failed mid-stream. Plain Error
  // (not AxiosError) so toApiFailure keeps this message instead of claiming the
  // server is unreachable.
  if (!blob.type.startsWith("image/")) {
    throw new Error(await messageFromBlob(blob) ?? "The model returned no image.");
  }

  return { blob, url: URL.createObjectURL(blob) };
}
