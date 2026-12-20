import type { NextRequest } from "next/server";
import { serveKodeInstallerScript } from "@/lib/kode-installer-proxy";

export async function GET(req: NextRequest) {
  return serveKodeInstallerScript(req, "install.ps1");
}

