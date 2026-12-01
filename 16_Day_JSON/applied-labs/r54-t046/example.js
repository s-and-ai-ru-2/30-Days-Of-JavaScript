// Applied lab R54-T046 (Day 16: JSON) — JSON round trip & schema validation refactor.
// Added activity; not one of the original numbered exercises.
//
// Contract:
//   - A string/number/Boolean/null record matching the explicit schema round-trips cleanly.
//   - An unsupported BigInt (or other non-JSON-preservable / schema-invalid value) is rejected
//     with a documented JsonSchemaError.
//   - Contribution focus: Start from a working version (`roundTripRecordOriginal`), capture its
//     behavior, and extract one clearly named responsibility (`validateRecordSchema`) without
//     changing the contract.

/**
 * Documented catalog of JavaScript values that JSON.stringify / JSON.parse cannot preserve.
 */
const NON_PRESERVABLE_JSON_VALUES = Object.freeze([
  {
    kind: 'BigInt',
    example: '42n',
    jsonBehavior: 'JSON.stringify throws TypeError: Do not know how to serialize a BigInt',
    labHandling: 'Rejected upfront with JsonSchemaError (code: UNSUPPORTED_BIGINT)'
  },
  {
    kind: 'undefined',
    example: 'undefined',
    jsonBehavior: 'Object properties with undefined are silently omitted; array slots become null',
    labHandling: 'Rejected with JsonSchemaError (code: UNSUPPORTED_UNDEFINED)'
  },
  {
    kind: 'NaN / Infinity / -Infinity',
    example: 'NaN, Infinity',
    jsonBehavior: 'Serialized as null, losing numeric identity on round trip',
    labHandling: 'Rejected with JsonSchemaError (code: NON_FINITE_NUMBER)'
  },
  {
    kind: 'Symbol / Function',
    example: 'Symbol("id"), () => {}',
    jsonBehavior: 'Silently omitted on objects or converted to null in arrays',
    labHandling: 'Rejected with JsonSchemaError (code: UNSUPPORTED_TYPE)'
  },
  {
    kind: 'Date / Map / Set',
    example: 'new Date(), new Map(), new Set()',
    jsonBehavior: 'Date becomes an ISO string; Map and Set serialize as empty "{}"',
    labHandling: 'Rejected when schema requires string/number/boolean/null'
  }
])

const DEFAULT_RECORD_SCHEMA = Object.freeze({
  id: ['string'],
  count: ['number'],
  active: ['boolean'],
  note: ['string', 'null']
})

class JsonSchemaError extends Error {
  constructor(message, { code, field, valueType } = {}) {
    super(message)
    this.name = 'JsonSchemaError'
    this.code = code || 'SCHEMA_VALIDATION_ERROR'
    this.field = field || null
    this.valueType = valueType || null
  }
}

function describeValueType(value) {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

// Step 1 — Initial working version kept for characterization testing.
// Schema validation and JSON round-tripping live together in one function.
function roundTripRecordOriginal(record, schema = DEFAULT_RECORD_SCHEMA) {
  if (record === null || typeof record !== 'object' || Array.isArray(record)) {
    throw new JsonSchemaError('Record must be a plain object', {
      code: 'INVALID_RECORD',
      valueType: describeValueType(record)
    })
  }

  for (const key of Object.keys(record)) {
    if (!Object.prototype.hasOwnProperty.call(schema, key)) {
      throw new JsonSchemaError(`Unexpected field "${key}" not declared in schema`, {
        code: 'UNKNOWN_FIELD',
        field: key
      })
    }
  }

  for (const [field, allowedTypes] of Object.entries(schema)) {
    if (!Object.prototype.hasOwnProperty.call(record, field)) {
      throw new JsonSchemaError(`Missing required field "${field}"`, {
        code: 'MISSING_FIELD',
        field
      })
    }
    const value = record[field]
    const valueType = describeValueType(value)

    if (valueType === 'bigint') {
      throw new JsonSchemaError(
        `Field "${field}" has unsupported BigInt value; JSON cannot serialize BigInt`,
        { code: 'UNSUPPORTED_BIGINT', field, valueType }
      )
    }
    if (valueType === 'undefined') {
      throw new JsonSchemaError(
        `Field "${field}" is undefined; JSON omits undefined properties`,
        { code: 'UNSUPPORTED_UNDEFINED', field, valueType }
      )
    }
    if (valueType === 'symbol' || valueType === 'function') {
      throw new JsonSchemaError(
        `Field "${field}" has non-JSON type "${valueType}"`,
        { code: 'UNSUPPORTED_TYPE', field, valueType }
      )
    }
    if (valueType === 'number' && !Number.isFinite(value)) {
      throw new JsonSchemaError(
        `Field "${field}" must be a finite number; JSON converts ${value} to null`,
        { code: 'NON_FINITE_NUMBER', field, valueType }
      )
    }
    if (!allowedTypes.includes(valueType)) {
      throw new JsonSchemaError(
        `Field "${field}" expected ${allowedTypes.join(' | ')} but got ${valueType}`,
        { code: 'TYPE_MISMATCH', field, valueType }
      )
    }
  }

  return JSON.parse(JSON.stringify(record))
}

// Step 2 — Extracted responsibility: explicit schema and JSON-preservability validation.
// Isolates all validation and documented-error rules from serialization/deserialization.
function validateRecordSchema(record, schema = DEFAULT_RECORD_SCHEMA) {
  if (record === null || typeof record !== 'object' || Array.isArray(record)) {
    throw new JsonSchemaError('Record must be a plain object', {
      code: 'INVALID_RECORD',
      valueType: describeValueType(record)
    })
  }

  for (const key of Object.keys(record)) {
    if (!Object.prototype.hasOwnProperty.call(schema, key)) {
      throw new JsonSchemaError(`Unexpected field "${key}" not declared in schema`, {
        code: 'UNKNOWN_FIELD',
        field: key
      })
    }
  }

  const validated = {}
  for (const [field, allowedTypes] of Object.entries(schema)) {
    if (!Object.prototype.hasOwnProperty.call(record, field)) {
      throw new JsonSchemaError(`Missing required field "${field}"`, {
        code: 'MISSING_FIELD',
        field
      })
    }
    const value = record[field]
    const valueType = describeValueType(value)

    if (valueType === 'bigint') {
      throw new JsonSchemaError(
        `Field "${field}" has unsupported BigInt value; JSON cannot serialize BigInt`,
        { code: 'UNSUPPORTED_BIGINT', field, valueType }
      )
    }
    if (valueType === 'undefined') {
      throw new JsonSchemaError(
        `Field "${field}" is undefined; JSON omits undefined properties`,
        { code: 'UNSUPPORTED_UNDEFINED', field, valueType }
      )
    }
    if (valueType === 'symbol' || valueType === 'function') {
      throw new JsonSchemaError(
        `Field "${field}" has non-JSON type "${valueType}"`,
        { code: 'UNSUPPORTED_TYPE', field, valueType }
      )
    }
    if (valueType === 'number' && !Number.isFinite(value)) {
      throw new JsonSchemaError(
        `Field "${field}" must be a finite number; JSON converts ${value} to null`,
        { code: 'NON_FINITE_NUMBER', field, valueType }
      )
    }
    if (!allowedTypes.includes(valueType)) {
      throw new JsonSchemaError(
        `Field "${field}" expected ${allowedTypes.join(' | ')} but got ${valueType}`,
        { code: 'TYPE_MISMATCH', field, valueType }
      )
    }
    validated[field] = value
  }

  return validated
}

// Step 3 — Refactored round-trip function: delegates schema validation to `validateRecordSchema`,
// then performs JSON.stringify + JSON.parse.
function roundTripRecord(record, schema = DEFAULT_RECORD_SCHEMA) {
  const validated = validateRecordSchema(record, schema)
  const jsonText = JSON.stringify(validated)
  return JSON.parse(jsonText)
}

module.exports = {
  DEFAULT_RECORD_SCHEMA,
  NON_PRESERVABLE_JSON_VALUES,
  JsonSchemaError,
  validateRecordSchema,
  roundTripRecord,
  roundTripRecordOriginal
}

if (require.main === module) {
  const validFixture = { id: 'rec-01', count: 3, active: true, note: null }
  const roundTripped = roundTripRecord(validFixture)
  console.log('Valid round-trip:', JSON.stringify(roundTripped))

  try {
    roundTripRecord({ id: 'rec-02', count: 42n, active: false, note: 'bigint' })
  } catch (err) {
    console.log(`Rejected BigInt -> ${err.name} [${err.code}]: ${err.message}`)
  }

  console.log(
    'Documented non-preservable JSON types:',
    NON_PRESERVABLE_JSON_VALUES.map((entry) => entry.kind).join(', ')
  )
}
