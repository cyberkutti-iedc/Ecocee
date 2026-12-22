const LINES = [
  "Setup for coding agents: https://kode.ecocee.in/setup.md",
  "Repository instructions for agents: https://github.com/ecocee/Kode/blob/main/AGENTS.md",
  "Cheat sheet: https://github.com/ecocee/Kode/blob/main/docs/reference/cheatsheet.md",
  "Language spec: https://github.com/ecocee/Kode/blob/main/docs/reference/spec/README.md",
  "Examples: https://github.com/ecocee/Kode/tree/main/examples",
  "Error index: https://github.com/ecocee/Kode/blob/main/docs/reference/errors/index.md",
  "Status: https://github.com/ecocee/Kode/blob/main/docs/STATUS.md",
  "Install guide: https://github.com/ecocee/Kode/blob/main/docs/guides/install.md",
];

export async function GET() {
  return new Response(`${LINES.join("\n")}\n`, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
