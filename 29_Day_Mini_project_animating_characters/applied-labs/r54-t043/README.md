# R54-T043 — Search and Numeric Sort Composition (State/Invariant Lab)

Combines a case-insensitive name filter and a numeric `order` sort on a local character-animation dataset.

## Invariant

For every `(query, direction)` state:
- Rendered items equal `selectAndSort(CHARACTER_DATASET, query, direction)`.
- Filtering is case-insensitive (`"ALPHA"` matches `"Alpha Pulse"`, `"Alpha Glow"`, `"Alpha Wave"`).
- Sorting is numeric (`2` comes before `10`, not lexicographic `"10"` before `"2"`).
- The underlying `CHARACTER_DATASET` is never mutated, so clearing the query and restoring `asc` yields the exact initial sequence.

## Run check

```sh
node 29_Day_Mini_project_animating_characters/applied-labs/r54-t043/check.mjs
```
