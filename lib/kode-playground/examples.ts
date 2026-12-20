export interface PlaygroundExample {
  id: string;
  label: string;
  description: string;
  code: string;
  args?: string;
  stdin?: string;
}

export const PLAYGROUND_EXAMPLES: PlaygroundExample[] = [
  {
    id: "hello",
    label: "Hello World",
    description: "Top-level execution with string interpolation.",
    code: `// Kode runs top-level statements directly — no main() required.
name = "Kode"
print("hello, \${name}!")
`,
  },
  {
    id: "fibonacci",
    label: "Fibonacci",
    description: "Typed recursive function and loop.",
    code: `fn fib(n: int) -> int {
    if n <= 1 {
        return n
    }
    return fib(n - 1) + fib(n - 2)
}

for i in 0..12 {
    print("fib(\${i}) = \${fib(i)}")
}
`,
  },
  {
    id: "channels",
    label: "Concurrency / Channels",
    description: "Spawn a task and send typed messages across Channel<int>.",
    code: `fn produce(out: Channel<int>, count: int) {
    for i in 0..count {
        send(out, i * 10)
    }
    close(out)
}

jobs: Channel<int> = channel()
worker = spawn produce(jobs, 4)

for i in 0..4 {
    print("received: \${recv(jobs)}")
}

await worker
`,
  },
  {
    id: "json-http",
    label: "JSON & HTTP Types",
    description: "Build structured JSON payloads and route handlers (non-blocking).",
    code: `fn make_user(id: int, name: string) -> string {
    user = json_obj()
    user["id"] = json_int(id)
    user["name"] = json_string(name)
    return json_map(user).encode()
}

// In a full app, attach handlers to Router() and call serve(8080, routes)
routes = Router()
routes.get("/health", |req: Request| Response.text("ok"))

print(make_user(7, "Asha"))
`,
  },
];

