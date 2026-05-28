import { NextResponse } from "next/server";
import { verifyToken, TOKEN_COOKIE } from "@/lib/auth";

const PUBLIC_API = ["/api/auth/login", "/api/webhooks"];

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/webhooks")) return NextResponse.next();
  if (pathname === "/api/auth/login") return NextResponse.next();

  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  const session = token ? await verifyToken(token) : null;

  if (pathname.startsWith("/api/")) {
    if (!session) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (!session) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/:path*",
  ],
};
