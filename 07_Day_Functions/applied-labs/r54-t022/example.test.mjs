import test from 'node:test'
import assert from 'node:assert/strict'
import { greet } from './example.js'

test('returns greeting when explicit name and language are provided', () => {
  assert.equal(greet('Ada', 'en'), 'Hello, Ada!')
  assert.equal(greet('Ada', 'es'), 'Hola, Ada!')
})

test('uses default language "en" when language is omitted or undefined', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!')
  assert.equal(greet('Ada', undefined), 'Hello, Ada!')
})

test('trims surrounding whitespace on valid names', () => {
  assert.equal(greet('  Ada  '), 'Hello, Ada!')
})

test('rejects empty, whitespace-only, and non-string names', () => {
  assert.throws(() => greet(''), { name: 'TypeError' })
  assert.throws(() => greet('   \t\n'), { name: 'TypeError' })
  assert.throws(() => greet(undefined), { name: 'TypeError' })
  assert.throws(() => greet(null), { name: 'TypeError' })
  assert.throws(() => greet(123), { name: 'TypeError' })
})

test('rejects empty or unsupported explicit language values instead of silently defaulting', () => {
  assert.throws(() => greet('Ada', ''), { name: 'RangeError' })
  assert.throws(() => greet('Ada', '   '), { name: 'RangeError' })
  assert.throws(() => greet('Ada', 'de'), { name: 'RangeError' })
})
