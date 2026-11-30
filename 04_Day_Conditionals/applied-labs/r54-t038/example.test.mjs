import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { classifyScore, createGrader } = require('./example.js')

// Fixture from the contract, plus the edges 0 and 100.
const fixture = [
  [0, 'fail'],
  [39, 'fail'],
  [40, 'pass'],
  [74, 'pass'],
  [75, 'distinction'],
  [100, 'distinction']
]
const invalid = [-1, 101, NaN, '75', undefined]

test('boundaries classify as fail / pass / distinction', () => {
  for (const [score, expected] of fixture) {
    assert.equal(classifyScore(score), expected, `score ${score}`)
  }
})

test('scores outside 0..100 or non-numbers are rejected', () => {
  for (const score of invalid) {
    assert.throws(() => classifyScore(score), RangeError, `score ${String(score)}`)
  }
})

test('grader starts in the empty state', () => {
  const grader = createGrader()
  const s = grader.getState()
  assert.equal(s.status, 'empty')
  assert.equal(s.grade, null)
})

test('error state, then recovery on the next valid input with the same grader', () => {
  const grader = createGrader()

  const bad = grader.submit(101)
  assert.equal(bad.status, 'error')
  assert.equal(bad.grade, null)
  assert.match(bad.error, /0 to 100/)

  const good = grader.submit(75) // same instance, no restart
  assert.deepEqual(good, { status: 'ok', grade: 'distinction', error: null })
  assert.deepEqual(
    grader.getState().history.map(h => h.status),
    ['error', 'ok']
  )
})

test('grader can fail and recover repeatedly', () => {
  const grader = createGrader()
  for (const [score, expected] of fixture) {
    assert.equal(grader.submit(-5).status, 'error')
    assert.equal(grader.submit(score).grade, expected)
  }
  assert.equal(grader.getState().history.length, fixture.length * 2)
})
