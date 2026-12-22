import setup from "./content.json";

// Bundled from ecocee/Kode docs/agents/setup.md so the route serves the page
// even before the upstream file is merged to main.
export async function GET() {
  return new Response(setup.markdown, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
}
