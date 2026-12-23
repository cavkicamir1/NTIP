import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/cart", "/orders", "/admin"];
const GUEST_ONLY = ["/login", "/register"];

function matches(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasToken = request.cookies.has("token");

  if (!hasToken && matches(pathname, PROTECTED)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (hasToken && matches(pathname, GUEST_ONLY)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/cart/:path*", "/orders/:path*", "/admin/:path*", "/login", "/register"],
};
