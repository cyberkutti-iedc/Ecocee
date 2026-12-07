import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  // Subdomain routing
  const url = req.nextUrl.clone();
  const pathname = url.pathname;
  const hostname = req.headers.get("host") || "";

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