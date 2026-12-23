import { cookies } from "next/headers";
import { apiFetch, TOKEN_COOKIE } from "@/lib/api";

export type Role = {
  id: number;
  name: string;
};

export type User = {
  id: number;
  name: string;
  email: string;
  roles: Role[];
};

/** Trenutni korisnik iz Laravel /me, ili null ako nije prijavljen. */
export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return null;

  try {
    const res = await apiFetch("/me");
    if (!res.ok) return null;
    return (await res.json()) as User;
  } catch {
    return null;
  }
}

/** Brza provjera bez poziva API-ja: postoji li cookie s tokenom. */
export async function isLoggedIn() {
  return (await cookies()).has(TOKEN_COOKIE);
}

export function hasRole(user: User | null, ...roles: string[]) {
  return !!user?.roles.some((role) => roles.includes(role.name));
}
