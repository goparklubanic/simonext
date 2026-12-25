import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-cookie-name";

/**
 * Penjaga rute tingkat-awal (optimistic check): hanya memeriksa keberadaan
 * cookie sesi. Verifikasi penuh token + role dilakukan di Server Component /
 * Route Handler (getCurrentUser, requireRole). Setara auth middleware Laravel:
 * semua grup renstra/rensi/edit/admin wajib login; publik: /, /login,
 * /welcome, /idgenerator, /api/auth/*.
 */
export function proxy(request: NextRequest) {
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  if (hasSession) return NextResponse.next();

  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/renstra/:path*",
    "/rensi/:path*",
    "/edit/:path*",
    "/admin/:path*",
    "/rahasia/:path*",
    "/api/v0/:path*",
  ],
};
