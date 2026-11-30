import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { execFileSync } from 'node:child_process'

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const { countRuns } = require('./example.js')
const readme = readFileSync(join(here, 'README.md'), 'utf8')

// Returns the text between <!-- name:start --> and <!-- name:end -->.
function section(name) {
  const m = readme.match(new RegExp(`<!-- ${name}:start -->([\\s\\S]*?)<!-- ${name}:end -->`))
  assert.ok(m, `README is missing the ${name} section`)
  return m[1]
}
const fenced = text => text.match(/```\w*\n([\s\S]*?)```/)[1]

test('"aaabbc" gives a×3, b×2, c×1', () => {
  assert.deepEqual(countRuns('aaabbc'), [
    { symbol: 'a', count: 3 },
    { symbol: 'b', count: 2 },
    { symbol: 'c', count: 1 }
  ])
})

test('empty string gives []', () => {
  assert.deepEqual(countRuns(''), [])
})

test('runs are only counted when consecutive', () => {
  assert.deepEqual(countRuns('abca'), [
    { symbol: 'a', count: 1 },
    { symbol: 'b', count: 1 },
    { symbol: 'c', count: 1 },
    { symbol: 'a', count: 1 }
  ])
  assert.deepEqual(countRuns('z'), [{ symbol: 'z', count: 1 }])
})

test('published README example runs in a fresh process and prints the documented output', () => {
  const code = fenced(section('example'))
  const expected = fenced(section('output'))
  const actual = execFileSync(process.execPath, ['-e', code], { cwd: here, encoding: 'utf8' })
  assert.equal(actual, expected)
})

test('worked explanation table matches the real intermediate state', () => {
  const fmt = r => `${r.symbol}×${r.count}`
  const trace = []
  countRuns('aaabbc', trace)
  const rows = trace.map(
    s => `| ${s.i} | ${s.ch} | ${s.action} | ${fmt(s.current)} | ${s.runs.map(fmt).join(', ') || '(none)'} |`
  )
  const documented = section('trace')
    .trim()
    .split('\n')
    .slice(2) // skip header + separator
  assert.deepEqual(documented, rows)
})
