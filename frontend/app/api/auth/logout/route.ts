import { NextResponse } from "next/server";
import { apiFetch, TOKEN_COOKIE } from "@/lib/api";

export async function POST() {
  try {
    // Poništi token i na Laravelu; cookie se briše u svakom slučaju.
    await apiFetch("/logout", { method: "POST" });
  } catch {
    // server nedostupan: svejedno odjavi lokalno
  }

  const response = NextResponse.json({ message: "Odjavljen." });
  response.cookies.delete(TOKEN_COOKIE);
  return response;
}
