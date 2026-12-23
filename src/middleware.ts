import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  // "/" is the language choice screen, so it must not redirect to a locale.
  if (request.nextUrl.pathname === "/") return NextResponse.next();

  const response = intl(request);
  // Behind the reverse proxy Next only knows its internal address (localhost:3020),
  // so point redirects at the public site instead.
  const location = response.headers.get("location");
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (location && site && process.env.NODE_ENV === "production") {
    const url = new URL(location, request.url);
    response.headers.set("location", new URL(url.pathname + url.search, site).toString());
  }
  return response;
}

export const config = {
  matcher: "/((?!api|admin|_next|media|.*\\..*).*)",
};
