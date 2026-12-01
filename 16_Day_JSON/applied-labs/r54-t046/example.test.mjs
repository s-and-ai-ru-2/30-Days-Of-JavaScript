import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const {
  DEFAULT_RECORD_SCHEMA,
  NON_PRESERVABLE_JSON_VALUES,
  JsonSchemaError,
  validateRecordSchema,
  roundTripRecord,
  roundTripRecordOriginal
} = require('./example.js')

const VALID_FIXTURES = [
  { id: 'item-1', count: 0, active: false, note: null },
  { id: 'item-2', count: 42.5, active: true, note: 'verified' }
]

const BIG_INT_FIXTURE = { id: 'item-bigint', count: 42n, active: true, note: null }

const INVALID_FIXTURES = [
  { label: 'BigInt', input: BIG_INT_FIXTURE, expectedCode: 'UNSUPPORTED_BIGINT' },
  { label: 'undefined', input: { id: 'u', count: 1, active: true, note: undefined }, expectedCode: 'UNSUPPORTED_UNDEFINED' },
  { label: 'NaN', input: { id: 'n', count: Number.NaN, active: true, note: null }, expectedCode: 'NON_FINITE_NUMBER' },
  { label: 'Infinity', input: { id: 'inf', count: Number.POSITIVE_INFINITY, active: true, note: null }, expectedCode: 'NON_FINITE_NUMBER' },
  { label: 'Symbol', input: { id: 'sym', count: 1, active: true, note: Symbol('x') }, expectedCode: 'UNSUPPORTED_TYPE' },
  { label: 'wrong type', input: { id: 'bad', count: '1', active: true, note: null }, expectedCode: 'TYPE_MISMATCH' },
  { label: 'missing field', input: { id: 'miss', count: 1, active: true }, expectedCode: 'MISSING_FIELD' },
  { label: 'unknown field', input: { id: 'extra', count: 1, active: true, note: null, extra: 1 }, expectedCode: 'UNKNOWN_FIELD' }
]

test('string/number/Boolean/null records round-trip faithfully', () => {
  for (const fixture of VALID_FIXTURES) {
    const result = roundTripRecord(fixture)
    assert.deepEqual(result, fixture)
    assert.notEqual(result, fixture)
  }
})

test('unsupported BigInt is rejected with documented JsonSchemaError', () => {
  assert.throws(
    () => roundTripRecord(BIG_INT_FIXTURE),
    (err) =>
      err instanceof JsonSchemaError &&
      err.name === 'JsonSchemaError' &&
      err.code === 'UNSUPPORTED_BIGINT' &&
      err.field === 'count' &&
      /BigInt/i.test(err.message)
  )
})

test('non-preservable JSON values are documented and rejected on round trip', () => {
  const documentedKinds = NON_PRESERVABLE_JSON_VALUES.map((item) => item.kind)
  assert.ok(documentedKinds.includes('BigInt'))
  assert.ok(documentedKinds.includes('undefined'))
  assert.ok(documentedKinds.includes('NaN / Infinity / -Infinity'))

  for (const { input, expectedCode } of INVALID_FIXTURES) {
    assert.throws(
      () => roundTripRecord(input),
      (err) => err instanceof JsonSchemaError && err.code === expectedCode
    )
  }
})

test('extracted validateRecordSchema works standalone without altering schema', () => {
  const validated = validateRecordSchema(VALID_FIXTURES[0], DEFAULT_RECORD_SCHEMA)
  assert.deepEqual(validated, VALID_FIXTURES[0])
  assert.throws(
    () => validateRecordSchema(BIG_INT_FIXTURE, DEFAULT_RECORD_SCHEMA),
    (err) => err instanceof JsonSchemaError && err.code === 'UNSUPPORTED_BIGINT'
  )
})

test('refactor characterization: roundTripRecord matches roundTripRecordOriginal on all fixtures', () => {
  for (const fixture of VALID_FIXTURES) {
    assert.deepEqual(roundTripRecord(fixture), roundTripRecordOriginal(fixture))
  }

  for (const { label, input, expectedCode } of INVALID_FIXTURES) {
    let originalError
    let refactoredError
    assert.throws(() => {
      try {
        roundTripRecordOriginal(input)
      } catch (err) {
        originalError = err
        throw err
      }
    }, JsonSchemaError)
    assert.throws(() => {
      try {
        roundTripRecord(input)
      } catch (err) {
        refactoredError = err
        throw err
      }
    }, JsonSchemaError)

    assert.equal(refactoredError.code, originalError.code, `${label} error code must match`)
    assert.equal(refactoredError.code, expectedCode, `${label} error code matches expected`)
    assert.equal(refactoredError.message, originalError.message, `${label} message must match`)
  }
})
