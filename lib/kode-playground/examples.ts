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
  {
    id: "list-methods",
    label: "List methods",
    code: `// [bool] lists now support sort, contains, index_of, pop, clear,
// reverse, insert, remove_at, first, and last.
flags = [true, false, true, false]
flags.sort()
print("sorted flags: \${flags}")
print("contains true: \${flags.contains(true)}")
print("index of false: \${flags.index_of(false)}")
print("first: \${flags.first()}")
print("last: \${flags.last()}")

flags.insert(1, true)
print("after insert: \${flags}")
flags.remove_at(0)
print("after remove_at: \${flags}")
flags.reverse()
print("reversed: \${flags}")
flags.pop()
print("after pop: \${flags}")
flags.clear()
print("after clear: \${flags.len()}")

// [int?], [float?], and [bool?] list methods now work too.
maybe = [1, none, 3]
print("optional first: \${maybe.first()}")
print("optional contains none: \${maybe.contains(none)}")
`,
  },
];
