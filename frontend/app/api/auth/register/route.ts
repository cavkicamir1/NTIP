import { NextResponse } from "next/server";
import { API_URL, TOKEN_COOKIE, tokenCookieOptions } from "@/lib/api";

export async function POST(request: Request) {
  const body = await request.text();

  let res: Response;
  try {
    res = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ message: "Server nije dostupan." }, { status: 502 });
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // Samo poruka i greške validacije (bez Laravel debug tracea).
    return NextResponse.json({ message: data.message, errors: data.errors }, { status: res.status });
  }

  const response = NextResponse.json({ user: data.user }, { status: 201 });
  response.cookies.set(TOKEN_COOKIE, data.token, tokenCookieOptions);
  return response;
}
