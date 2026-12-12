"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { usePathname } from "next/navigation";

import { MeroNavbar } from "@/components/mero/MeroNavbar";

export function NavbarWrapper() {
  const pathname = usePathname() || "";
  const hideForPaths = ["/niti", "/kode", "/showcase", "/products", "/kuttai", "/docs"];
  const hideByPath = hideForPaths.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const [hideByHost, setHideByHost] = useState(false);

  useEffect(() => {
    const hostname = typeof window !== "undefined" ? window.location.hostname : "";
    const subdomain = hostname.split(".")[0];
    setHideByHost(["kode", "niti"].includes(subdomain));
  }, [pathname]);

  if (pathname.startsWith("/mero")) {
    return <MeroNavbar />;
  }

  return hideByPath || hideByHost ? null : <Navbar />;
}
