# Applied Lab R54-T050: Set and Map Tag Grouping

> **Added activity.** This is not one of the original numbered Day 10 exercises.

Practises `Set` and `Map` from [Day 10: Sets and Maps](../../10_day_Sets_and_Maps.md).

## Contract

| Input | Expected Map Counts | Expected Unique Tags (`Set`) | Unique Count |
| --- | --- | --- | --- |
| `['JS', 'js', 'Python']` | `{ js: 2, python: 1 }` | `['js', 'python']` | `2` |
| `['  React ', 'REACT', 'node', 'Node  ', '']` | `{ react: 2, node: 2 }` | `['react', 'node']` | `2` |
| `[]` | `{}` | `[]` | `0` |

## Reference Comparison Focus

`example.js` provides both the `Map`/`Set` implementation (`groupTags`) and an independent simpler plain-object/array reference implementation (`groupTagsReference`) alongside `EXPECTED_RESULT_TABLE`. `example.test.mjs` asserts that `groupTags` matches both the expected-result table and `groupTagsReference` on every case.

## Run

```sh
node 10_Day_Sets_and_Maps/applied-labs/r54-t050/example.js
node --test 10_Day_Sets_and_Maps/applied-labs/r54-t050/example.test.mjs
```

Requires Node.js (uses built-in `node:test` and `node:assert/strict`, no external dependencies).
