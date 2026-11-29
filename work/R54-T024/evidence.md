# Evidence: R54-T024

- Command: `node --test 11_Day_Destructuring_and_spreading/applied-labs/r54-t024/example.test.mjs`
- Node: v24.22.0

## Inputs & Expected vs Actual
- `mergeConfig({ limit: 10, enabled: true }, { limit: 0, enabled: false })` -> expected `{ limit: 0, enabled: false }` (passed)
- `mergeConfig(defaults, { limit: undefined, enabled: false })` -> expected `limit: 10, enabled: false` (passed)
- Multi-step `applyConfigSequence` invariant check -> every step preserved defined overrides including 0 and false and left defaults unmutated (passed)

## Test Runner Output
```text
✔ preserves explicit 0 and false overrides against truthy defaults (0.521667ms)
✔ falls back to defaults only when override keys are omitted or undefined (0.054ms)
✔ maintains the override/fallback/immutability invariant across a sequence of operations (0.161875ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 42.927875
```
