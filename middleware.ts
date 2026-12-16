import { NextResponse, type NextRequest } from "next/server";
import { hasPreviewAccess, PREVIEW_COOKIE } from "./lib/access";

// Everything except the public landing page, preview switch and static assets.
const PUBLIC = [/^\/$/, /^\/preview$/, /^\/_next\//, /^\/favicon/, /^\/api\/payments\/paystack\/webhook$/];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some((re) => re.test(pathname))) return NextResponse.next();
  if (hasPreviewAccess(req.cookies.get(PREVIEW_COOKIE)?.value)) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/";
  url.search = "";
  url.hash = "join";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|webp|ico|txt)$).*)"],
};
