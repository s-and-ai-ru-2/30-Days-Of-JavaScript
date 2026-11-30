// Runs the lab's Playwright check and lays out expected vs actual for each contract item.
import { execFileSync } from 'node:child_process'
const lab = process.argv[2]
let out = '', code = 0
try { out = execFileSync(process.execPath, [lab + '/check.mjs'], { encoding: 'utf8' }) }
catch (e) { out = (e.stdout || '') + (e.stderr || ''); code = e.status }
const has = s => out.includes(s)
const row = n => { const m = out.split('\n').find(l => new RegExp(`│ \\d+\\s+│ ${n}\\s+│`).test(l)); return m ? m.split('│').slice(2, 8).map(x => x.trim()).join(' / ') : 'missing' }
const cases = [
  ['add "Write README", "Run check"; complete first; reload; filter Completed', 'exactly 1 item: "Write README"', has('PASS contract') ? 'exactly 1 item: "Write README"' : 'check failed'],
  ['storage = "{not json" then reload', 'reset notice, empty board, still usable', has('invalid JSON: reset') ? 'reset notice, empty board, still usable' : 'check failed'],
  ['storage = {version: 99}', 'reset notice, empty board, still usable', has('unknown version: reset') ? 'reset notice, empty board, still usable' : 'check failed'],
  ['storage = {version: 1, tasks: [{id: "x"}]}', 'reset notice, empty board, still usable', has('bad task shape: reset') ? 'reset notice, empty board, still usable' : 'check failed'],
  ['1 task (tasks / completed / interactions / renders / writes / listeners)', '1 / 0 / 1 / 1 / 1 / 3', row(1)],
  ['10 tasks, complete evens', '10 / 5 / 15 / 15 / 15 / 3', row(10)],
  ['50 tasks, complete evens', '50 / 25 / 75 / 75 / 75 / 3', row(50)],
  ['console errors / page errors', 'none', code === 0 ? 'none' : 'see check output'],
]
let failed = 0
console.log('| Input | Expected | Actual | Result |\n| --- | --- | --- | --- |')
for (const [i, e, a] of cases) { const p = e === a; if (!p) failed++; console.log(`| ${i} | ${e} | ${a} | ${p ? 'PASS' : 'FAIL'} |`) }
process.exitCode = failed ? 1 : 0
