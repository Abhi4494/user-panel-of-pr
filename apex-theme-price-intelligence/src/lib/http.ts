import axios from "axios";

/**
 * HTTP client for the real Price Intelligence API. The UI runs on mock data for now (see `src/services`),
 * flip `VITE_USE_MOCK=false` and point `VITE_API_BASE_URL` at the API when it is ready.
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
  withCredentials: true,
  timeout: 20_000,
});

export const USE_MOCK: boolean = (import.meta.env.VITE_USE_MOCK ?? "true") !== "false";

/** Resolve mock data after a short delay so loading states are exercised. */
export function mock<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}
