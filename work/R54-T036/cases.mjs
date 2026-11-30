// Runs each contract input against the lab and prints expected vs actual.
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { greet } = require(process.argv[2] + '/example.js')
const cases = [
  { input: "greet('Ada', 'en')", run: () => greet('Ada', 'en'), expected: 'Hello, Ada!' },
  { input: "greet('Ada')", run: () => greet('Ada'), expected: 'Hello, Ada!' },
  { input: "greet('   ')", run: () => greet('   '), expected: 'throws TypeError' },
  { input: "greet('')", run: () => greet(''), expected: 'throws TypeError' },
]
let failed = 0
console.log('| Input | Expected | Actual | Result |\n| --- | --- | --- | --- |')
for (const c of cases) {
  let actual
  try { actual = c.run() } catch (e) { actual = `throws ${e.name}` }
  const pass = actual === c.expected; if (!pass) failed++
  console.log(`| \`${c.input}\` | ${c.expected} | ${actual} | ${pass ? 'PASS' : 'FAIL'} |`)
}
process.exitCode = failed ? 1 : 0
