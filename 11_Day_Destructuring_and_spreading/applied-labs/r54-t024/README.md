# R54-T024 — Day 11 Applied Lab: Destructured Configuration

## Goal
Merge configuration defaults with explicit overrides while preserving defined falsy values (`0` and `false`).
For example, `defaults = { limit: 10, enabled: true }` and `overrides = { limit: 0, enabled: false }` produces `{ limit: 0, enabled: false }`.

## Stated Invariant
Across any step `S_i = mergeConfig(S_{i-1}, overrides_i)`:
1. **Explicit defined values win:** For every key `k`, if `overrides_i[k] !== undefined` (including `0`, `false`, or `''`), then `S_i[k] === overrides_i[k]`.
2. **Only `undefined` falls back:** If `overrides_i[k] === undefined`, then `S_i[k] === S_{i-1}[k]`.
3. **Immutability:** Neither `defaults`, any prior state `S_{i-1}`, nor `overrides_i` is mutated.

## Files
- `example.js` — `mergeConfig` and `applyConfigSequence`
- `example.test.mjs` — `node:test` assertions checking falsy preservation and the state invariant

## Running the Tests
From the repository root:
```bash
node --test 11_Day_Destructuring_and_spreading/applied-labs/r54-t024/example.test.mjs
```
