import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { greet, greetOriginal, normalizeName } = require('./example.js')

// Fixture: every case from the contract.
const ok = [
  { args: ['Ada', 'en'], expected: 'Hello, Ada!' },
  { args: ['Ada'], expected: 'Hello, Ada!' } // omitted language -> 'en'
]
const blank = ['', '   ', '\t\n']

test('name=Ada, language=en gives "Hello, Ada!"', () => {
  assert.equal(greet('Ada', 'en'), 'Hello, Ada!')
})

test('omitted language uses the default "en"', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!')
  assert.equal(greet('Ada', undefined), 'Hello, Ada!')
})

test('blank names are rejected with a TypeError', () => {
  for (const name of blank) {
    assert.throws(() => greet(name), TypeError)
  }
  assert.throws(() => greet(), TypeError)
})

test('refactor keeps the contract: greet() matches the original version', () => {
  for (const { args, expected } of ok) {
    assert.equal(greetOriginal(...args), expected)
    assert.equal(greet(...args), greetOriginal(...args))
  }
  for (const name of blank) {
    assert.throws(() => greetOriginal(name), TypeError)
    assert.throws(() => greet(name), TypeError)
  }
})

test('extracted responsibility: normalizeName validates and trims', () => {
  assert.equal(normalizeName('  Ada '), 'Ada')
  assert.throws(() => normalizeName('  '), TypeError)
  assert.throws(() => normalizeName(42), TypeError)
})
