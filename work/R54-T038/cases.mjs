// Runs each contract input against the lab and prints expected vs actual.
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { classifyScore, createGrader } = require(process.argv[2] + '/example.js')
const run = s => { try { return classifyScore(s) } catch (e) { return `throws ${e.name}` } }
const grader = createGrader()
const cases = [
  ['classifyScore(39)', () => run(39), 'fail'],
  ['classifyScore(40)', () => run(40), 'pass'],
  ['classifyScore(74)', () => run(74), 'pass'],
  ['classifyScore(75)', () => run(75), 'distinction'],
  ['classifyScore(-1)', () => run(-1), 'throws RangeError'],
  ['classifyScore(101)', () => run(101), 'throws RangeError'],
  ['grader.submit(101).status', () => grader.submit(101).status, 'error'],
  ['then same grader.submit(75).grade', () => grader.submit(75).grade, 'distinction'],
]
let failed = 0
console.log('| Input | Expected | Actual | Result |\n| --- | --- | --- | --- |')
for (const [input, fn, expected] of cases) {
  const actual = fn(); const pass = actual === expected; if (!pass) failed++
  console.log(`| \`${input}\` | ${expected} | ${actual} | ${pass ? 'PASS' : 'FAIL'} |`)
}
process.exitCode = failed ? 1 : 0
