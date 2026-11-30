import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { checkoutTotal } = require('./example.js')

// A minimal logger spy: records every debug() call.
function spyLogger() {
  const calls = []
  return { calls, debug: event => calls.push(event) }
}

const fixture = [
  { total: 50, expected: 50 },
  { total: 99.99, expected: 99.99 },
  { total: 100, expected: 90 },
  { total: 150, expected: 135 }
]

test('logger spy receives one structured event', () => {
  const logger = spyLogger()
  const result = checkoutTotal(150, { logger })
  assert.equal(result, 135)
  assert.equal(logger.calls.length, 1)
  assert.deepEqual(logger.calls[0], {
    event: 'checkout.discount',
    total: 150,
    eligible: true,
    result: 135
  })
})

test('disabling the logger returns the same result for every fixture', () => {
  for (const { total, expected } of fixture) {
    const withLogger = checkoutTotal(total, { logger: spyLogger() })
    assert.equal(checkoutTotal(total), withLogger, `total ${total} (omitted)`)
    assert.equal(checkoutTotal(total, { logger: null }), withLogger, `total ${total} (null)`)
    assert.equal(withLogger, expected, `total ${total}`)
  }
})

test('no debug output leaks to console when the logger is disabled', t => {
  const debug = t.mock.method(console, 'debug', () => {})
  const log = t.mock.method(console, 'log', () => {})
  checkoutTotal(150)
  assert.equal(debug.mock.callCount(), 0)
  assert.equal(log.mock.callCount(), 0)
})

// Focused regression test for the decisive condition (total >= 100).
// It passes on the correct code and fails on the one-line mutant
// `total > DISCOUNT_THRESHOLD`; see work/R54-T040/failing-check-proof.txt.
test('boundary: exactly 100 is eligible, 99.99 is not', () => {
  const logger = spyLogger()
  assert.equal(checkoutTotal(100, { logger }), 90)
  assert.equal(checkoutTotal(99.99, { logger }), 99.99)
  assert.deepEqual(
    logger.calls.map(c => c.eligible),
    [true, false]
  )
})

test('invalid totals are rejected', () => {
  assert.throws(() => checkoutTotal(-1), RangeError)
  assert.throws(() => checkoutTotal('100'), RangeError)
})
