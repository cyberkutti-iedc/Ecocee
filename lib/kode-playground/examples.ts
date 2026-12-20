export interface PlaygroundExample {
  id: string;
  label: string;
  code: string;
}

export const PLAYGROUND_EXAMPLES: PlaygroundExample[] = [
  {
    id: "hello",
    label: "Hello",
    code: `print("hello, world")
`,
  },
  {
    id: "functions",
    label: "Functions",
    code: `fn greet(name: string) -> string => "hi, \${name}!"

fn add(a: int, b: int) -> int {
    return a + b
}

print(greet("Asha"))
print("2 + 3 = \${add(2, 3)}")
`,
  },
  {
    id: "lists",
    label: "Lists",
    code: `nums = [1, 2, 3, 4]
total = 0

for n in nums {
    total = total + n
}

print("count: \${nums.len()}")
print("sum: \${total}")
`,
  },
];
