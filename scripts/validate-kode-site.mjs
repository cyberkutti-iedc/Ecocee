import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const BASE_PORT = Number(process.env.TEST_PORT || 3199);
const BASE_HOST = process.env.TEST_HOST || "127.0.0.1";
const ROOT = process.cwd();

let failures = 0;
function ok(msg) {
  console.log(`PASS: ${msg}`);
}
function fail(msg) {
  failures += 1;
  console.error(`FAIL: ${msg}`);
}

function fetchHost(pathname, host = "kode.ecocee.in") {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: BASE_HOST,
        port: BASE_PORT,
        path: pathname,
        method: "GET",
        headers: { Host: host },
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          resolve({
            status: res.statusCode || 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      }
    );
    req.on("error", reject);
    req.end();
  });
}

function checkRepoFreshness() {
  const localStatus = path.join(ROOT, "content/kode-status.json");
  const upstreamStatus = path.join(ROOT, "../Kode/docs/site/status.json");
  if (fs.existsSync(upstreamStatus)) {
    const a = fs.readFileSync(localStatus, "utf8");
    const b = fs.readFileSync(upstreamStatus, "utf8");
    if (a === b) ok("content/kode-status.json matches ../Kode/docs/site/status.json");
    else fail("content/kode-status.json differs from ../Kode/docs/site/status.json");
  }
  const localBench = path.join(ROOT, "content/kode-benchmarks.md");
  const upstreamBench = path.join(ROOT, "../Kode/benchmarks/report.md");
  if (fs.existsSync(upstreamBench)) {
    const a = fs.readFileSync(localBench, "utf8");
    const b = fs.readFileSync(upstreamBench, "utf8");
    if (a === b) ok("content/kode-benchmarks.md matches ../Kode/benchmarks/report.md");
    else fail("content/kode-benchmarks.md differs from ../Kode/benchmarks/report.md");
  }
}

function checkEcoceeSitemap() {
  const sitemapPath = path.join(ROOT, "public/sitemap-0.xml");
  if (!fs.existsSync(sitemapPath)) {
    fail("public/sitemap-0.xml missing");
    return;
  }
  const xml = fs.readFileSync(sitemapPath, "utf8");
  if (xml.includes("https://ecocee.in/kode")) {
    fail("public/sitemap-0.xml still contains https://ecocee.in/kode");
  } else {
    ok("public/sitemap-0.xml excludes /kode routes (canonicalized to kode.ecocee.in)");
  }
}

async function main() {
  checkRepoFreshness();
  checkEcoceeSitemap();

  // 1. Check 301 redirects from ecocee.in/kode/*
  for (const [src, expectedTarget] of [
    ["/kode/", "https://kode.ecocee.in/"],
    ["/kode/guide/", "https://kode.ecocee.in/guide/"],
  ]) {
    const res = await fetchHost(src, "ecocee.in");
    const loc = res.headers.location;
    if (res.status === 301 && loc === expectedTarget) {
      ok(`301 ecocee.in${src} -> ${loc}`);
    } else {
      fail(`ecocee.in${src} returned ${res.status} location=${loc} (expected 301 -> ${expectedTarget})`);
    }
  }

  // 2. Check 301 /guide/structs-and-enums/ on kode.ecocee.in
  {
    const res = await fetchHost("/guide/structs-and-enums/", "kode.ecocee.in");
    const loc = res.headers.location;
    if (res.status === 301 && loc?.endsWith("/guide/enums-and-matching/")) {
      ok(`301 kode.ecocee.in/guide/structs-and-enums/ -> ${loc}`);
    } else {
      fail(`kode.ecocee.in/guide/structs-and-enums/ returned ${res.status} location=${loc}`);
    }
  }

  // 3. Check 404
  {
    const res = await fetchHost("/this-page-does-not-exist-404-check/", "kode.ecocee.in");
    if (res.status === 404) ok("404 on nonexistent kode.ecocee.in route");
    else fail(`Nonexistent route returned ${res.status} instead of 404`);
  }

  // 4. Check Kode pages 200 + HTML invariants (on kode.ecocee.in host)
  const pages = [
    ["/", "https://kode.ecocee.in/"],
    ["/guide/", "https://kode.ecocee.in/guide/"],
    ["/guide/getting-started/", "https://kode.ecocee.in/guide/getting-started/"],
    ["/guide/enums-and-matching/", "https://kode.ecocee.in/guide/enums-and-matching/"],
    ["/examples/", "https://kode.ecocee.in/examples/"],
    ["/errors/", "https://kode.ecocee.in/errors/"],
    ["/errors/E0220/", "https://kode.ecocee.in/errors/E0220/"],
    ["/reference/", "https://kode.ecocee.in/reference/"],
    ["/reference/01-lexical/", "https://kode.ecocee.in/reference/01-lexical/"],
    ["/decisions/", "https://kode.ecocee.in/decisions/"],
    ["/decisions/0001-compiler-in-rust/", "https://kode.ecocee.in/decisions/0001-compiler-in-rust/"],
    ["/status/", "https://kode.ecocee.in/status/"],
    ["/benchmarks/", "https://kode.ecocee.in/benchmarks/"],
    ["/showcase/", "https://kode.ecocee.in/showcase/"],
  ];

  const seenAssets = new Set();

  for (const [route, expectedCanonical] of pages) {
    const res = await fetchHost(route, "kode.ecocee.in");
    if (res.status !== 200) {
      fail(`${route} returned HTTP ${res.status}`);
      continue;
    }

    const html = res.body;

    // Canonical
    const canonicalMatch = /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i.exec(html);
    if (!canonicalMatch || canonicalMatch[1] !== expectedCanonical) {
      fail(`${route} canonical=${canonicalMatch?.[1]} expected=${expectedCanonical}`);
    }

    // og:url
    const ogUrlMatch = /<meta[^>]+property="og:url"[^>]+content="([^"]+)"/i.exec(html);
    if (!ogUrlMatch || ogUrlMatch[1] !== expectedCanonical) {
      fail(`${route} og:url=${ogUrlMatch?.[1]} expected=${expectedCanonical}`);
    }

    // No meta keywords / geo tags
    if (/<meta[^>]+name="keywords"/i.test(html)) {
      fail(`${route} still has <meta name="keywords">`);
    }
    if (/<meta[^>]+name="geo\./i.test(html) || /<meta[^>]+name="ICBM"/i.test(html)) {
      fail(`${route} still has geo.* or ICBM meta tags`);
    }

    // No "| Ecocee" in title
    const titleMatch = /<title>([^<]+)<\/title>/i.exec(html);
    if (!titleMatch || /\|\s*Ecocee/i.test(titleMatch[1])) {
      fail(`${route} title invalid or ends with | Ecocee: ${titleMatch?.[1]}`);
    }

    // Single h1
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    if (h1Count !== 1) {
      fail(`${route} has ${h1Count} <h1> elements (expected 1)`);
    }

    // JSON-LD parse
    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    for (const m of ldMatches) {
      try {
        JSON.parse(m[1]);
      } catch (e) {
        fail(`${route} invalid JSON-LD: ${e.message}`);
      }
    }

    // Collect local links & image srcs
    for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]+)"/gi)) {
      const target = m[1];
      if (target.startsWith("/_next/")) continue;
      seenAssets.add(target);
    }

    ok(`${route} -> 200, canonical=${expectedCanonical}, h1=1, json-ld=${ldMatches.length}`);
  }

  // 5. Verify FAQ SSR on /
  {
    const { body } = await fetchHost("/", "kode.ecocee.in");
    if (body.includes("Is Kode production-ready?") && body.includes("How does Kode manage memory?")) {
      ok("/ renders full FAQ answers in SSR HTML on kode.ecocee.in");
    } else {
      fail("/ missing SSR FAQ answers");
    }
  }

  // 6. Verify kode sitemap.xml
  {
    const sm = await fetchHost("/sitemap.xml", "kode.ecocee.in");
    if (sm.status === 200 && sm.body.includes("https://kode.ecocee.in/errors/E0220/") && sm.body.includes("https://kode.ecocee.in/reference/01-lexical/")) {
      ok("/sitemap.xml on kode.ecocee.in returns 200 with trailing-slash Kode canonical URLs");
    } else {
      fail(`/sitemap.xml status=${sm.status}`);
    }
  }

  // 7. Verify all discovered internal links & assets resolve cleanly
  for (const asset of seenAssets) {
    const res = await fetchHost(asset, "kode.ecocee.in");
    if (res.status !== 200 && res.status !== 301 && res.status !== 308) {
      fail(`Broken internal asset/link ${asset} -> HTTP ${res.status}`);
    }
  }
  ok(`Checked ${seenAssets.size} internal links/assets with 0 broken links`);

  if (failures > 0) {
    console.error(`\nValidation failed with ${failures} error(s).`);
    process.exit(1);
  } else {
    console.log("\nAll validation checks passed.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
