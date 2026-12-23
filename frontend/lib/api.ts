import { cookies } from "next/headers";

export const API_URL = process.env.API_URL ?? "http://localhost:8000/api";

export const TOKEN_COOKIE = "token";

export const tokenCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 24 * 7,
};

/**
 * Server-side poziv Laravel API-ja. Token iz httpOnly cookieja šalje se kao Bearer.
 */
export async function apiFetch(path: string, init: RequestInit = {}) {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store" });
}

/** GET koji vraća JSON; svaka greška ide na najbliži error.tsx. */
export async function apiJson<T>(path: string): Promise<T> {
  const res = await apiFetch(path);
  if (!res.ok) {
    throw new Error(`API ${path} je vratio status ${res.status}.`);
  }
  return res.json() as Promise<T>;
}
