import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeConfig, applyConfigSequence } from './example.js'

test('preserves explicit 0 and false overrides against truthy defaults', () => {
  const defaults = { limit: 10, enabled: true }
  const overrides = { limit: 0, enabled: false }

  const result = mergeConfig(defaults, overrides)

  assert.deepEqual(result, { limit: 0, enabled: false })
  assert.deepEqual(defaults, { limit: 10, enabled: true }, 'defaults must remain unmutated')
})

test('falls back to defaults only when override keys are omitted or undefined', () => {
  const defaults = { limit: 10, enabled: true, mode: 'auto' }

  assert.deepEqual(
    mergeConfig(defaults, { limit: undefined, enabled: false }),
    { limit: 10, enabled: false, mode: 'auto' }
  )
  assert.deepEqual(mergeConfig(defaults), { limit: 10, enabled: true, mode: 'auto' })
})

test('maintains the override/fallback/immutability invariant across a sequence of operations', () => {
  const defaults = { limit: 10, enabled: true }
  const steps = [
    { limit: 0 },
    { enabled: false },
    { limit: undefined, enabled: true },
    { limit: 25, enabled: false }
  ]

  const history = applyConfigSequence(defaults, steps)

  assert.deepEqual(history, [
    { limit: 10, enabled: true },
    { limit: 0, enabled: true },
    { limit: 0, enabled: false },
    { limit: 0, enabled: true },
    { limit: 25, enabled: false }
  ])

  for (let i = 0; i < steps.length; i += 1) {
    const prev = history[i]
    const next = history[i + 1]
    const patch = steps[i]

    for (const key of Object.keys(prev)) {
      const expected = patch[key] !== undefined ? patch[key] : prev[key]
      assert.equal(next[key], expected, `invariant violated at step ${i + 1} for key "${key}"`)
    }
  }

  assert.deepEqual(defaults, { limit: 10, enabled: true })
})
