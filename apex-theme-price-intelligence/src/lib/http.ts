import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { oldUiUrl } from "@/lib/paths";

/**
 * HTTP client for the Price Intelligence API: the same API, session cookies and `x-auth-token` header as the old
 * user panel (client/src/lib/api.ts), so a user who is signed in there is signed in here.
 * Paths are relative to the API root, e.g. `http.get("/v1/user-panel/profile")`.
 */
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "") + "/api";
const AUTH_TOKEN = import.meta.env.VITE_API_AUTH_TOKEN ?? "";
const HEADERS = AUTH_TOKEN ? { "x-auth-token": AUTH_TOKEN } : undefined;

export const http = axios.create({ baseURL: BASE_URL, withCredentials: true, timeout: 20_000, headers: HEADERS });

/** Real API by default; `VITE_USE_MOCK=true` forces the mock data (the hosted preview does this). */
export const USE_MOCK: boolean = (import.meta.env.VITE_USE_MOCK ?? "true") !== "false";

/** Browser URL of a file the API serves (profile photos): `uploaded-files/...` -> same origin / API base. */
export const fileUrl = (path: string) => (/^https?:\/\//i.test(path) ? path : `${BASE_URL.replace(/\/api$/, "")}/${path.replace(/^\/+/, "")}`);

let renewing: Promise<boolean> | null = null;
/** Renews the session via `POST /v1/user-panel/refresh` (cookie based). Parallel 401s share one renewal. */
function renewSession(): Promise<boolean> {
  renewing ??= axios
    .post(`${BASE_URL}/v1/user-panel/refresh`, { refreshToken: "" }, { withCredentials: true, headers: HEADERS })
    .then(() => true, () => false)
    .finally(() => {
      renewing = null;
    });
  return renewing;
}

type Retriable = InternalAxiosRequestConfig & { _renewed?: boolean };

/** A 401 renews the session once and repeats the call; if that fails the user is sent to the sign-in screen. */
http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as Retriable | undefined;
  if (error.response?.status !== 401 || !config || config._renewed) throw error;
  config._renewed = true;
  if (await renewSession()) return http(config);
  window.location.assign(oldUiUrl("/account/login"));
  throw error;
});

/** The API's own message for a failed call (e.g. "Old password incorrect"), or `fallback`. */
export function apiMessage(error: unknown, fallback: string): string {
  const message = axios.isAxiosError(error) ? (error.response?.data as { message?: unknown } | undefined)?.message : undefined;
  return typeof message === "string" && message ? message : fallback;
}

/** Resolve mock data after a short delay so loading states are exercised. */
export function mock<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}
