import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/jwt";

// First gate only: every admin API handler re-checks the role against the database.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  const needsAdmin = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");

  if (session && (!needsAdmin || session.role === "ADMIN")) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: session ? "Forbidden" : "Sign in required" }, { status: session ? 403 : 401 });
  }
  if (session) return NextResponse.redirect(new URL("/", request.url));
  const login = new URL("/login", request.url);
  login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/dashboard/:path*", "/submit"],
};
