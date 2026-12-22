const UPSTREAM = "https://raw.githubusercontent.com/ecocee/Kode/main/docs/agents/setup.md";

export async function GET() {
  try {
    const res = await fetch(UPSTREAM, { next: { revalidate: 300 } });
    if (!res.ok) {
      return new Response("setup.md is unavailable\n", {
        status: 502,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
    return new Response(await res.text(), {
      headers: {
        "content-type": "text/markdown; charset=utf-8",
        "cache-control": "public, max-age=300",
      },
    });
  } catch {
    return new Response("setup.md is unavailable\n", {
      status: 502,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
}
