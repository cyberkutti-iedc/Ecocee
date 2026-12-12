import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const KODE_BIN =
  process.env.KODE_BIN || "/Users/sreeraj/Projects/Personal/Kode/target/release/kode";
const KODE_REPO = "/Users/sreeraj/Projects/ECOCEE INTERNAL/Kode";
const OUT_FILE = path.join(process.cwd(), "content/kode-cli-fixtures.json");
const TMP_DIR = "/tmp/kode-fixture-capture";
fs.mkdirSync(TMP_DIR, { recursive: true });

function runKode(args, cwd = KODE_REPO) {
  try {
    const stdout = execFileSync(KODE_BIN, args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { exitCode: 0, stdout: stdout.trimEnd(), stderr: "" };
  } catch (err) {
    return {
      exitCode: err.status ?? 1,
      stdout: (err.stdout?.toString("utf8") || "").trimEnd(),
      stderr: (err.stderr?.toString("utf8") || "").trimEnd(),
    };
  }
}

const MUTATIONS = [
  {
    id: "valid",
    label: "Valid program",
    summary: "Compiles cleanly with zero diagnostics.",
    filename: "app.kode",
    code: `class User {
    name: string
}

fn greet(u: User?) -> string {
    return u?.name ?? "guest"
}

print(greet(User(name: "Asha")))`,
  },
  {
    id: "e0220",
    label: "Unchecked optional (.)",
    summary: "Remove ?. and access u.name directly on User?.",
    filename: "app.kode",
    code: `class User {
    name: string
}

fn greet(u: User?) -> string {
    return u.name
}

print(greet(none))`,
  },
  {
    id: "e0210",
    label: "Mixed int + float",
    summary: "Add an int and a float without explicit conversion.",
    filename: "app.kode",
    code: `total = 1 + 2.5
print(total)`,
  },
  {
    id: "e0202",
    label: "Reassign different type",
    summary: "Store a string into an inferred int variable.",
    filename: "app.kode",
    code: `count = 1
count = "one"
print(count)`,
  },
  {
    id: "e0224",
    label: "Non-exhaustive match",
    summary: "Match on an int without a wildcard _ => arm.",
    filename: "app.kode",
    code: `status = 200
match status {
    200 => print("ok")
}`,
  },
];

const versionRes = runKode(["--version"]);
const helloRunRes = runKode(["run", "examples/basics/hello.kode"]);
const explainE0220Res = runKode(["explain", "E0220"]);
const doctorRes = runKode(["doctor"]);

const mutationsOut = MUTATIONS.map((m) => {
  const filePath = path.join(TMP_DIR, "app.kode");
  fs.writeFileSync(filePath, m.code + "\n");
  const textCheck = runKode(["check", "app.kode"], TMP_DIR);
  const jsonCheck = runKode(["check", "--format=json", "app.kode"], TMP_DIR);
  const runValid = m.id === "valid" ? runKode(["run", "app.kode"], TMP_DIR) : null;
  return {
    ...m,
    textCheck,
    jsonCheck,
    runValid,
  };
});

const payload = {
  capturedWith: versionRes.stdout,
  capturedAt: new Date().toISOString().slice(0, 10),
  helloRun: helloRunRes,
  explainE0220: explainE0220Res,
  doctor: doctorRes,
  mutations: mutationsOut,
};

fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2));
console.log("Wrote", OUT_FILE);
console.log("Version:", versionRes.stdout);
for (const m of mutationsOut) {
  console.log(`Mutation ${m.id}: exit=${m.jsonCheck.exitCode} json=${m.jsonCheck.stdout || m.jsonCheck.stderr}`);
}
