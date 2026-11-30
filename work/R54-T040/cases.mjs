// Runs each contract input against the lab and prints expected vs actual.
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { checkoutTotal } = require(process.argv[2] + '/example.js')
const spy = () => { const calls = []; return { calls, debug: e => calls.push(e) } }
const s = spy()
const cases = [
  ['checkoutTotal(150, { logger: spy })', () => checkoutTotal(150, { logger: s }), 135],
  ['spy events after that call', () => JSON.stringify(s.calls), JSON.stringify([{ event: 'checkout.discount', total: 150, eligible: true, result: 135 }])],
  ['checkoutTotal(150) (logger disabled)', () => checkoutTotal(150), 135],
  ['checkoutTotal(100, { logger: null })', () => checkoutTotal(100, { logger: null }), 90],
  ['checkoutTotal(99.99)', () => checkoutTotal(99.99), 99.99],
]
let failed = 0
console.log('| Input | Expected | Actual | Result |\n| --- | --- | --- | --- |')
for (const [input, fn, expected] of cases) {
  const actual = fn(); const pass = actual === expected; if (!pass) failed++
  console.log(`| \`${input}\` | \`${expected}\` | \`${actual}\` | ${pass ? 'PASS' : 'FAIL'} |`)
}
process.exitCode = failed ? 1 : 0
