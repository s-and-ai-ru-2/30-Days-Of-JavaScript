// Runs each contract input against the lab and prints expected vs actual.
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { countRuns } = require(process.argv[2] + '/example.js')
const cases = [
  { input: "'aaabbc'", arg: 'aaabbc', expected: [{symbol:'a',count:3},{symbol:'b',count:2},{symbol:'c',count:1}] },
  { input: "''", arg: '', expected: [] },
  { input: "'abca'", arg: 'abca', expected: [{symbol:'a',count:1},{symbol:'b',count:1},{symbol:'c',count:1},{symbol:'a',count:1}] },
]
let failed = 0
console.log('| Input | Expected | Actual | Result |\n| --- | --- | --- | --- |')
for (const c of cases) {
  const e = JSON.stringify(c.expected), a = JSON.stringify(countRuns(c.arg))
  const pass = e === a; if (!pass) failed++
  console.log(`| \`${c.input}\` | \`${e}\` | \`${a}\` | ${pass ? 'PASS' : 'FAIL'} |`)
}
process.exitCode = failed ? 1 : 0
