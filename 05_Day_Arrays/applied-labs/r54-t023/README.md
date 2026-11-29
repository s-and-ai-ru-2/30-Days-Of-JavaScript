# R54-T023 — Day 5 Applied Lab: Immutable Array Update

## Goal
Replace an item by `id` without modifying the original array or other object references:
- Updating `id = 2` creates a new array and a new object only for record `id = 2`, leaving all other item references intact.
- Passing an absent `id` returns an array with equivalent contents and untouched item references.
- Original array and original record values remain unmodified.

## Contribution Focus
Uses repeatable local fixtures (`createFixtureItems`) and an injected `now` clock dependency (`{ now }`) instead of global wall-clock state, and verifies in tests that two isolated runs produce identical results.

## Files
- `example.js` — `createFixtureItems` fixture factory and `replaceItemById`
- `example.test.mjs` — `node:test` assertions

## Running the Tests
From the repository root:
```bash
node --test 05_Day_Arrays/applied-labs/r54-t023/example.test.mjs
```
