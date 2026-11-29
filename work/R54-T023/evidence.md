# Evidence: R54-T023

- Command: `node --test 05_Day_Arrays/applied-labs/r54-t023/example.test.mjs`
- Node: v24.22.0

## Inputs & Expected vs Actual
- `replaceItemById(original, 2, { title: 'Write clean code', done: true }, { now })` -> only id=2 updated; id=1 and id=3 preserve object references; original intact (passed)
- `replaceItemById(original, 999, { done: true })` -> contents equivalent and references preserved (passed)
- Two isolated runs with `createFixtureItems()` and fixed `now` -> strictly equal output (passed)

## Test Runner Output
```text
✔ updating id=2 replaces only that record and preserves other references and original values (0.544333ms)
✔ absent ID leaves contents equivalent and preserves every object reference (0.055375ms)
✔ two isolated runs with the deterministic fixture and injected clock agree identically (0.061166ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 38.5415
```
