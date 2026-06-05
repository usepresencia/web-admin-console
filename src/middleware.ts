import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "presencia_admin_session";
const PUBLIC_PATHS = ["/api/auth", "/unauthorized"];

function isPublic(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname.startsWith(p));
}

function hasValidSessionCookie(req: NextRequest): boolean {
  const value = req.cookies.get(COOKIE_NAME)?.value;
  if (!value) return false;
  // Structural JWT check — crypto verification happens server-side (Node.js runtime)
  return value.split(".").length === 3;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isPublic(pathname)) return NextResponse.next();

  if (!hasValidSessionCookie(req)) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
