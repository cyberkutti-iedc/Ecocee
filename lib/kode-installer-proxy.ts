import { after, connection, type NextRequest, NextResponse } from "next/server";

export type KodeInstallerScript =
  | "setup.sh"
  | "setup.ps1"
  | "install.sh"
  | "install.ps1";

interface ScriptConfig {
  upstreamUrl: string;
  contentType: string;
  defaultPlatform: "unix" | "windows";
}

const SCRIPT_CONFIGS: Record<KodeInstallerScript, ScriptConfig> = {
  "setup.sh": {
    upstreamUrl: "https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh",
    contentType: "text/x-shellscript; charset=utf-8",
    defaultPlatform: "unix",
  },
  "setup.ps1": {
    upstreamUrl: "https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1",
    contentType: "text/plain; charset=utf-8",
    defaultPlatform: "windows",
  },
  "install.sh": {
    upstreamUrl: "https://raw.githubusercontent.com/ecocee/Kode/main/install.sh",
    contentType: "text/x-shellscript; charset=utf-8",
    defaultPlatform: "unix",
  },
  "install.ps1": {
    upstreamUrl: "https://raw.githubusercontent.com/ecocee/Kode/main/install.ps1",
    contentType: "text/plain; charset=utf-8",
    defaultPlatform: "windows",
  },
};

function detectClientTool(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  if (ua.includes("curl/")) return "curl";
  if (ua.includes("wget/")) return "wget";
  if (ua.includes("powershell") || ua.includes("windows powershell")) return "powershell";
  if (ua.includes("mozilla/") || ua.includes("chrome/") || ua.includes("safari/")) return "browser";
  if (!ua.trim()) return "unknown";
  return "other";
}

function detectPlatformHint(
  userAgent: string,
  secChPlatform: string,
  defaultPlatform: "unix" | "windows"
): string {
  const combined = `${userAgent} ${secChPlatform}`.toLowerCase();
  if (combined.includes("mac") || combined.includes("darwin")) return "macos";
  if (combined.includes("linux") || combined.includes("ubuntu") || combined.includes("debian")) {
    return "linux";
  }
  if (combined.includes("win")) return "windows";
  return defaultPlatform;
}

interface DownloadMeta {
  userAgent: string;
  secChPlatform: string;
  country: string;
  region: string;
  host: string;
}

async function trackInstallerDownload(
  meta: DownloadMeta,
  scriptName: KodeInstallerScript,
  defaultPlatform: "unix" | "windows"
): Promise<void> {
  const { userAgent, secChPlatform, country, region, host } = meta;

  const clientTool = detectClientTool(userAgent);
  const platformHint = detectPlatformHint(userAgent, secChPlatform, defaultPlatform);

  const measurementId = process.env.GA4_MEASUREMENT_ID || "G-HR9GWR3ZW5";
  const apiSecret = process.env.GA4_API_SECRET;

  console.info(
    JSON.stringify({
      event: "kode_installer_download",
      script: scriptName,
      client_tool: clientTool,
      platform_hint: platformHint,
      country,
      region,
      host,
      ga4_configured: Boolean(apiSecret),
      measurement_id: measurementId,
      ts: new Date().toISOString(),
    })
  );

  if (!apiSecret) return;

  const endpoint = `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(
    measurementId
  )}&api_secret=${encodeURIComponent(apiSecret)}`;

  const payload = {
    client_id: crypto.randomUUID(),
    non_personalized_ads: true,
    events: [
      {
        name: "kode_installer_download",
        params: {
          engagement_time_msec: 100,
          session_id: String(Math.floor(Date.now() / 1000)),
          script_name: scriptName,
          client_tool: clientTool,
          platform_hint: platformHint,
          country,
          host,
          value: 1,
        },
      },
    ],
  };

  try {
    const gaRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(1500),
    });
    if (!gaRes.ok) {
      console.warn(
        JSON.stringify({
          event: "kode_installer_ga4_error",
          status: gaRes.status,
          measurement_id: measurementId,
        })
      );
    }
  } catch (err) {
    console.warn(
      JSON.stringify({
        event: "kode_installer_ga4_exception",
        message: err instanceof Error ? err.message : "unknown",
      })
    );
  }
}

export async function serveKodeInstallerScript(
  req: NextRequest,
  scriptName: KodeInstallerScript
): Promise<NextResponse> {
  await connection();
  const config = SCRIPT_CONFIGS[scriptName];

  const meta: DownloadMeta = {
    userAgent: req.headers.get("user-agent") || "",
    secChPlatform: req.headers.get("sec-ch-ua-platform") || "",
    country: req.headers.get("x-vercel-ip-country") || "unknown",
    region: req.headers.get("x-vercel-ip-country-region") || "",
    host: req.headers.get("host") || "kode.ecocee.in",
  };

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(config.upstreamUrl, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    return NextResponse.redirect(config.upstreamUrl, 302);
  }

  if (!upstreamRes.ok) {
    return NextResponse.redirect(config.upstreamUrl, 302);
  }

  const body = await upstreamRes.text();

  after(async () => {
    await trackInstallerDownload(meta, scriptName, config.defaultPlatform);
  });

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": config.contentType,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "X-Kode-Upstream": config.upstreamUrl,
    },
  });
}

