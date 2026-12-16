import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE } from "@/lib/access";

// /preview?key=...  turns on access to the hidden marketplace in this browser.
// /preview?off      turns it off again.
export function GET(req: NextRequest) {
  const url = req.nextUrl;
  const key = process.env.PREVIEW_KEY;

  if (url.searchParams.has("off")) {
    const res = NextResponse.redirect(new URL("/", url));
    res.cookies.delete(PREVIEW_COOKIE);
    return res;
  }

  if (!key || key === "change-me" || url.searchParams.get("key") !== key) {
    return NextResponse.redirect(new URL("/#join", url));
  }

  const res = NextResponse.redirect(new URL("/market", url));
  res.cookies.set(PREVIEW_COOKIE, key, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  return res;
}
