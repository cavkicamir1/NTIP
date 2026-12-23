import type { NextRequest } from "next/server";
import { apiFetch } from "@/lib/api";

/**
 * Prosljeđuje /api/* zahtjeve na Laravel API, s Bearer tokenom iz httpOnly cookieja.
 * /api/auth/* ima vlastite rute i ne prolazi ovuda.
 */
async function forward(request: NextRequest, ctx: RouteContext<"/api/[...path]">) {
  const { path } = await ctx.params;
  const search = request.nextUrl.search;
  const hasBody = !["GET", "HEAD"].includes(request.method);

  const headers: HeadersInit = {};
  const contentType = request.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;

  let res: Response;
  try {
    res = await apiFetch(`/${path.map(encodeURIComponent).join("/")}${search}`, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
    });
  } catch {
    return Response.json({ message: "Server nije dostupan." }, { status: 502 });
  }

  if (!res.ok) {
    // Samo poruka i greške validacije (bez Laravel debug tracea).
    const data = await res.json().catch(() => ({}));
    return Response.json({ message: data.message, errors: data.errors }, { status: res.status });
  }

  return new Response(res.body, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
  });
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
