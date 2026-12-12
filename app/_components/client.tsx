"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, Reorder, motion, useReducedMotion } from "framer-motion";
import { trackInstallCopy } from "@/lib/analytics";
import { ExpandingCopyButton, SPRING_PRESS, SPRING_SNAPPY } from "./motion-primitives";

export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${on ? "in" : ""} ${className}`}>{children}</div>;
}

const TABS = [
  {
    id: "Hello world",
    file: "hello.kode",
    out: "hello, world",
    code: `print("hello, world")`,
  },
  {
    id: "Types",
    file: "types.kode",
    out: "Asha is 42",
    code: `n: int = 42
f = 3.5                # inferred
name = "Asha"
ok = true
print("\${name} is \${n}")`,
  },
  {
    id: "Functions",
    file: "functions.kode",
    out: "5\n42",
    code: `fn add(a: int, b: int = 0) -> int {
    return a + b
}

fn double(n: int) -> int => n * 2

print(add(2, 3))
print(double(21))`,
  },
  {
    id: "Classes",
    file: "classes.kode",
    out: "hi Asha",
    code: `class User {
    name: string
    tags: [string] = []

    fn greet() -> string => "hi \${name}"
}

u = User(name: "Asha")
print(u.greet())`,
  },
  {
    id: "Optionals",
    file: "optionals.kode",
    out: "5\n6",
    code: `score: int? = none
score = 5
print(score ?? 0)
if score != none {
    print(score + 1)
}`,
  },
  {
    id: "Collections",
    file: "collections.kode",
    out: "1 4\nasha 30\nravi 25",
    code: `xs = [1, 2, 3]
xs.add(10)
print(xs[0], xs.len())

ages = {"asha": 30, "ravi": 25}
for k, v in ages { print(k, v) }`,
  },
  {
    id: "Errors",
    file: "errors.kode",
    out: "boom",
    code: `try {
    throw "boom"
} catch e {
    print(e.message)
}`,
  },
  {
    id: "Tasks",
    file: "tasks.kode",
    out: "0",
    code: `jobs: Channel<int> = channel()

t = spawn produce(jobs)
print(recv(jobs))
await t`,
  },
  {
    id: "HTTP API",
    file: "api.kode",
    out: "listening on http://localhost:8080",
    code: `fn health(req: Request) -> Response {
    return Response.text("ok")
}

routes = Router()
routes.get("/health", health)
serve(8080, routes)`,
  },
];
const TOK = /(#.*|"[^"]*"|\b(?:fn|if|else|return|spawn|await|while|for|in|try|catch|finally|throw|class|interface|implements|enum|match|is|const|pub|break|continue|and|or|not|none|Channel|Router|Request|Response|User|Error)\b)/g;
const KW = /^(fn|if|else|return|spawn|await|while|for|in|try|catch|finally|throw|class|interface|implements|enum|match|is|const|pub|break|continue|and|or|not|none)$/;
const TYP = /^(Channel|Router|Request|Response|User|Error)$/;

const SLIDE_VARIANTS = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 24 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -24 }),
};

export function CodeTabs() {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [tabs, setTabs] = useState(TABS);
  const [activeId, setActiveId] = useState(TABS[0].id);
  const [direction, setDirection] = useState(1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const i = Math.max(0, tabs.findIndex((x) => x.id === activeId));
  const t = tabs[i] ?? tabs[0];

  const selectTab = (nextId: string) => {
    const nextIdx = tabs.findIndex((x) => x.id === nextId);
    setDirection(nextIdx >= i ? 1 : -1);
    setActiveId(nextId);
    setCopied(false);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(t.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
    trackInstallCopy();
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[190px_1fr]">
      {mounted ? (
        <Reorder.Group
          axis="y"
          values={tabs}
          onReorder={setTabs}
          role="tablist"
          aria-label="Code samples"
          className="flex gap-2 overflow-x-auto pb-2 scrollbar-none lg:flex-col lg:overflow-visible"
        >
          {tabs.map((x) => {
            const active = x.id === t.id;
            return (
              <Reorder.Item
                key={x.id}
                value={x}
                as="div"
                whileDrag={prefersReduced ? undefined : { scale: 1.02 }}
                transition={SPRING_SNAPPY}
                className="relative shrink-0"
              >
                <motion.button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectTab(x.id)}
                  whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                  transition={SPRING_PRESS}
                  className={`relative w-full cursor-grab rounded-[3px] px-4 py-2.5 text-left text-sm font-medium transition-colors active:cursor-grabbing ${
                    active
                      ? "text-white dark:text-[#12081F]"
                      : "border border-[#1E0A33]/15 bg-white text-[#5B4378] hover:border-[#7B2FBE] hover:text-[#1E0A33] dark:border-[#F4ECFC]/15 dark:bg-[#1B0B2E] dark:text-[#BBA6D4] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="code-tab-indicator"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-[3px] bg-[#1E0A33] dark:bg-[#F4ECFC]"
                    />
                  )}
                  <span className="relative z-10">{x.id}</span>
                </motion.button>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
      ) : (
        <div role="tablist" aria-label="Code samples" className="flex gap-2 overflow-x-auto pb-2 scrollbar-none lg:flex-col lg:overflow-visible">
          {tabs.map((x) => {
            const active = x.id === t.id;
            return (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(x.id)}
                className={`shrink-0 rounded-[3px] px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#1E0A33] text-white dark:bg-[#F4ECFC] dark:text-[#12081F]"
                    : "border border-[#1E0A33]/15 bg-white text-[#5B4378] hover:border-[#7B2FBE] hover:text-[#1E0A33] dark:border-[#F4ECFC]/15 dark:bg-[#1B0B2E] dark:text-[#BBA6D4] dark:hover:text-white"
                }`}
              >
                {x.id}
              </button>
            );
          })}
        </div>
      )}
      <div className="overflow-hidden rounded-[4px] border border-[#1E0A33]/15 text-[#F4ECFC] dark:border-[#F4ECFC]/15" style={{ background: "var(--code)" }}>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs text-[#BBA6D4]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#F5A623]" />
            <span className="mono">{t.file}</span>
          </div>
          <ExpandingCopyButton
            copied={copied}
            onClick={handleCopyCode}
            ariaLabel={`Copy ${t.file} code`}
            className="border border-white/15 font-mono text-[11px] text-[#D9C8EE] hover:border-[#F5A623] hover:text-white"
          />
        </div>
        <div className="relative overflow-hidden">
          {mounted ? (
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={t.id}
                custom={direction}
                variants={prefersReduced ? undefined : SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={SPRING_SNAPPY}
              >
                <pre role="tabpanel" className="mono min-h-[220px] overflow-x-auto p-5 text-[14px] leading-7"><code>
                  {t.code.split("\n").map((ln, n) => (
                    <div key={n} className="flex"><span className="w-8 shrink-0 select-none text-[#7D6A99]">{n + 1}</span><span>
                      {ln.split(TOK).map((p, k) => p.startsWith("#") ? <span key={k} className="text-[#9C88B8]">{p}</span> : p.startsWith('"') ? <span key={k} className="text-[#7FE0C4]">{p}</span> : KW.test(p) ? <span key={k} className="text-[#F5A623]">{p}</span> : TYP.test(p) ? <span key={k} className="font-medium text-[#C58BF2]">{p}</span> : p)}
                    </span></div>
                  ))}
                </code></pre>
                {t.out && <div className="mono border-t border-white/10 px-5 py-3 text-xs"><span className="text-[#9C88B8]">output  </span><span className="text-[#7FE0C4]">{t.out}</span></div>}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div>
              <pre role="tabpanel" className="mono min-h-[220px] overflow-x-auto p-5 text-[14px] leading-7"><code>
                {t.code.split("\n").map((ln, n) => (
                  <div key={n} className="flex"><span className="w-8 shrink-0 select-none text-[#7D6A99]">{n + 1}</span><span>
                    {ln.split(TOK).map((p, k) => p.startsWith("#") ? <span key={k} className="text-[#9C88B8]">{p}</span> : p.startsWith('"') ? <span key={k} className="text-[#7FE0C4]">{p}</span> : KW.test(p) ? <span key={k} className="text-[#F5A623]">{p}</span> : TYP.test(p) ? <span key={k} className="font-medium text-[#C58BF2]">{p}</span> : p)}
                  </span></div>
                ))}
              </code></pre>
              {t.out && <div className="mono border-t border-white/10 px-5 py-3 text-xs"><span className="text-[#9C88B8]">output  </span><span className="text-[#7FE0C4]">{t.out}</span></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Copy({ text }: { text: string }) {
  const [ok, setOk] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setOk(true);
      setTimeout(() => setOk(false), 1500);
    });
    trackInstallCopy();
  };

  return (
    <div className="mono flex items-center justify-between gap-4 rounded-[3px] border border-white/15 px-4 py-3 text-[13.5px] text-[#F4ECFC]" style={{ background: "var(--code)" }}>
      <code className="overflow-x-auto whitespace-nowrap"><span className="text-[#F5A623]">$ </span>{text}</code>
      <ExpandingCopyButton
        copied={ok}
        onClick={handleCopy}
        ariaLabel={`Copy command: ${text}`}
        className="shrink-0 border border-white/20 text-xs font-medium text-[#D9C8EE] hover:border-[#F5A623] hover:text-white"
      />
    </div>
  );
}