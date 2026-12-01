# R54-T046 Inputs, Expected vs Actual Results

| Case | Input | Expected | Actual |
| --- | --- | --- | --- |
| Valid string/number/Boolean/null record | `{ id: "item-1", count: 0, active: false, note: null }` | { id: "item-1", count: 0, active: false, note: null } | {"id":"item-1","count":0,"active":false,"note":null} |
| Unsupported BigInt rejected | `{ id: "item-bigint", count: 42n, active: true, note: null }` | Throws JsonSchemaError [UNSUPPORTED_BIGINT] | Throws JsonSchemaError [UNSUPPORTED_BIGINT]: Field "count" has unsupported BigInt value; JSON cannot serialize BigInt |
| Characterization equivalence | `roundTripRecord({ id: "item-2", count: 42.5, active: true, note: "verified" })` | Matches roundTripRecordOriginal | Matches roundTripRecordOriginal |
