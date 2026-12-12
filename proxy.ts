import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();
  const pathname = url.pathname;
  const hostname = (req.headers.get("host") || "").toLowerCase();
  const isKodeHost = hostname.startsWith("kode.");
  const isPrimaryEcoceeHost =
    hostname === "ecocee.in" || hostname === "www.ecocee.in";

  if (pathname.startsWith("/docs") || pathname.startsWith("/kode/docs")) {
    return NextResponse.redirect(
      new URL("https://github.com/ecocee/Kode/tree/main/docs"),
      301
    );
  }

  if (pathname.startsWith("/dotpaper") || pathname.startsWith("/mero")) {
    return NextResponse.redirect(new URL("/", req.url), 301);
  }

  // Canonical host 301: ecocee.in/kode/* -> https://kode.ecocee.in/*
  if (isPrimaryEcoceeHost && (pathname === "/kode" || pathname.startsWith("/kode/"))) {
    const stripped = pathname === "/kode" ? "/" : pathname.slice(5);
    const target = new URL(`https://kode.ecocee.in${stripped}${url.search}`);
    return NextResponse.redirect(target, 301);
  }

  // 301 old /guide/structs-and-enums slug -> /guide/enums-and-matching
  if (
    pathname === "/guide/structs-and-enums" ||
    pathname === "/guide/structs-and-enums/" ||
    pathname === "/kode/guide/structs-and-enums" ||
    pathname === "/kode/guide/structs-and-enums/"
  ) {
    const destPath = isKodeHost
      ? "/guide/enums-and-matching/"
      : "/kode/guide/enums-and-matching/";
    return NextResponse.redirect(new URL(destPath, req.url), 301);
  }

  if (hostname.startsWith("niti.")) {
    if (!pathname.startsWith("/niti")) {
      url.pathname = `/niti${pathname === "/" ? "" : pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  if (isKodeHost) {
    const publicPassthrough =
      pathname.startsWith("/_next/") ||
      pathname === "/llms.txt" ||
      pathname === "/llms-full.txt" ||
      pathname === "/robots.txt" ||
      pathname === "/manifest.json" ||
      pathname === "/favicon.ico" ||
      pathname === "/icon.png" ||
      pathname === "/icon.svg" ||
      pathname === "/apple-icon.png" ||
      pathname === "/og-banner.webp";

    if (!publicPassthrough && pathname !== "/kode" && !pathname.startsWith("/kode/")) {
      url.pathname = `/kode${pathname === "/" ? "" : pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
