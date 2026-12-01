# Applied Lab R54-T046: JSON Round Trip & Schema Validation

> **Added activity.** This is not one of the original numbered Day 16 exercises.

Practises `JSON.stringify()` and `JSON.parse()` from [Day 16: JSON](../../16_day_json.md), with explicit schema validation and documentation of values JSON cannot preserve.

## Contract

Schema: `{ id: string, count: number (finite), active: boolean, note: string | null }`.

| Input | Expected result |
| --- | --- |
| `{ id: 'item-1', count: 0, active: false, note: null }` | Round-trips to a deeply equal object (`string` / `number` / `boolean` / `null` preserved) |
| `{ id: 'item-bigint', count: 42n, active: true, note: null }` | Throws `JsonSchemaError` (`code: 'UNSUPPORTED_BIGINT'`, `field: 'count'`) |
| `undefined`, `NaN`, `Infinity`, `Symbol`, wrong type, missing/unknown field | Throws `JsonSchemaError` with the matching documented error code |

## Values JSON Cannot Preserve

- **`BigInt` (`42n`)**: `JSON.stringify` throws `TypeError`; this lab rejects it upfront with `JsonSchemaError` (`UNSUPPORTED_BIGINT`).
- **`undefined`**: omitted on object properties and converted to `null` in arrays; rejected with `UNSUPPORTED_UNDEFINED`.
- **`NaN`, `Infinity`, `-Infinity`**: serialized as `null`; rejected with `NON_FINITE_NUMBER`.
- **`Symbol` / `Function`**: omitted on objects or serialized as `null` in arrays; rejected with `UNSUPPORTED_TYPE`.
- **`Date` / `Map` / `Set`**: `Date` becomes an ISO string; `Map` and `Set` serialize to `{}`; rejected when the schema expects primitives or `null`.

## Refactor Focus

1. **Working baseline (`roundTripRecordOriginal`)**: validates fields and performs `JSON.parse(JSON.stringify(record))` in a single function.
2. **Captured behavior**: tests run every valid and invalid fixture against `roundTripRecordOriginal`.
3. **Extracted responsibility (`validateRecordSchema`)**: schema and JSON-preservability validation is extracted into `validateRecordSchema`, while `roundTripRecord` delegates validation to it and preserves the exact same return values and error contract.

## Run

```sh
node 16_Day_JSON/applied-labs/r54-t046/example.js
node --test 16_Day_JSON/applied-labs/r54-t046/example.test.mjs
```

Requires Node.js (uses built-in `node:test` and `node:assert/strict`, no external dependencies).
