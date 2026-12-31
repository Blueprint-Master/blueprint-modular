import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { LOCALE_COOKIE, LOCALE_HEADER, PATH_HEADER, VISIT_COOKIE } from "@/lib/i18n/constants";
import { englishPath, routePath } from "@/lib/i18n/paths";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // /settings vers /dashboard (avant tout rendu React, évite erreurs client).
  // La racine "/" sert l'accueil public du site.
  if (pathname === "/settings") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  const headers = new Headers(req.headers);
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const route = routePath(pathname);
    const url = req.nextUrl.clone();
    if (route === pathname || route.startsWith("/en/")) {
      // Unknown English address: try the French name of the page, else the plain address.
      const plain = pathname.slice(3) || "/";
      url.pathname = englishPath(plain) ?? plain;
      return NextResponse.redirect(url);
    }
    url.pathname = route;
    headers.set(LOCALE_HEADER, "en");
    headers.set(PATH_HEADER, route);
    const response = NextResponse.rewrite(url, { request: { headers } });
    // Pages without an English address follow this visit. It is not a choice: no
    // redirect comes from it, and it ends with the session.
    if (req.headers.get("sec-fetch-dest") === "document")
      response.cookies.set(VISIT_COOKIE, "en", { path: "/", sameSite: "lax" });
    return response;
  }

  // On a translated page the address alone decides the language: the cookie would
  // otherwise turn half of an open French page to English on the next click.
  // A reader who chose English is sent to the English address, on a real visit only.
  // An /en address comes back here once rewritten: its language is already decided.
  // (Sent by a caller, the header only changes the page that caller gets: nothing is cached.)
  const english = englishPath(pathname);
  if (english && headers.get(LOCALE_HEADER) !== "en") {
    if (req.headers.get("sec-fetch-dest") === "document" && req.cookies.get(LOCALE_COOKIE)?.value === "en") {
      const url = req.nextUrl.clone();
      url.pathname = english;
      return NextResponse.redirect(url);
    }
    headers.set(LOCALE_HEADER, "fr");
  }

  // Plus de redirection vers /login : l'app est accessible sans authentification.
  headers.set(PATH_HEADER, pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: [
    "/settings", "/dashboard/:path*", "/en", "/en/:path*",
    // The French side of the pages listed in lib/i18n/paths.ts.
    "/", "/docs/:path*", "/modules/:path*", "/composants/:path*", "/galerie/:path*",
    "/mcp", "/built-for-ai", "/presentation", "/manifeste", "/resources",
  ],
};
