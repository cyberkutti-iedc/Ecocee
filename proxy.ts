import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  // Subdomain routing
  const url = req.nextUrl.clone();
  const pathname = url.pathname;
  const hostname = req.headers.get("host") || "";

  // Permanent 301 redirect: old ecocee.in/kode/* URLs -> kode.ecocee.in/*
  if (hostname === "ecocee.in" || hostname === "www.ecocee.in") {
    if (pathname === "/kode" || pathname.startsWith("/kode/")) {
      const rest = pathname === "/kode" ? "" : pathname.slice("/kode".length);
      const target = `https://kode.ecocee.in${rest === "" ? "/" : rest}`;
      return NextResponse.redirect(target, 301);
    }
  }

  if (pathname.startsWith("/docs") || pathname.startsWith("/kode/docs")) {
    return NextResponse.redirect(new URL("https://github.com/ecocee/Kode/tree/main/docs"));
  }

  if (pathname.startsWith("/dotpaper") || pathname.startsWith("/mero")) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (hostname.startsWith("niti.")) {
    if (!pathname.startsWith("/niti")) {
      url.pathname = `/niti${pathname === "/" ? "" : pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  if (hostname.startsWith("kode.")) {
    if (pathname !== "/kode" && !pathname.startsWith("/kode/")) {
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