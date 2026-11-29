import test from 'node:test'
import assert from 'node:assert/strict'
import { createFixtureItems, replaceItemById } from './example.js'

test('updating id=2 replaces only that record and preserves other references and original values', () => {
  const original = createFixtureItems()
  const fixedClock = () => '2026-02-01T10:00:00.000Z'

  const updated = replaceItemById(original, 2, { title: 'Write clean code', done: true }, { now: fixedClock })

  assert.notEqual(updated, original, 'should return a new array reference')
  assert.equal(updated[0], original[0], 'item id=1 should keep the exact same object reference')
  assert.equal(updated[2], original[2], 'item id=3 should keep the exact same object reference')
  assert.notEqual(updated[1], original[1], 'item id=2 should be a new object reference')

  assert.deepEqual(updated[1], {
    id: 2,
    title: 'Write clean code',
    done: true,
    updatedAt: '2026-02-01T10:00:00.000Z'
  })

  // Original record remains completely intact
  assert.deepEqual(original[1], {
    id: 2,
    title: 'Write code',
    done: false
  })
})

test('absent ID leaves contents equivalent and preserves every object reference', () => {
  const original = createFixtureItems()
  const result = replaceItemById(original, 999, { done: true })

  assert.notEqual(result, original)
  assert.deepEqual(result, original)
  assert.equal(result[0], original[0])
  assert.equal(result[1], original[1])
  assert.equal(result[2], original[2])
})

test('two isolated runs with the deterministic fixture and injected clock agree identically', () => {
  const runOnce = () => {
    const fixture = createFixtureItems()
    return replaceItemById(fixture, 2, { done: true }, { now: () => '2026-03-01T12:00:00.000Z' })
  }

  const firstRun = runOnce()
  const secondRun = runOnce()

  assert.deepEqual(firstRun, secondRun)
})
