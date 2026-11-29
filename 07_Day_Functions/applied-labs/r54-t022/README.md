# R54-T022 — Day 7 Applied Lab: Function Defaults & Boundary Handling

## Goal
Implement `greet(name, language = 'en')` with a default language and explicit validation for empty or blank names.

## Boundary Conditions
1. **Valid input with explicit language:** `greet('Ada', 'en')` returns `'Hello, Ada!'`.
2. **Omitted / `undefined` language:** `greet('Ada')` and `greet('Ada', undefined)` fall back to `'en'` via the JavaScript default parameter and return `'Hello, Ada!'`.
3. **Blank or invalid `name`:** `''`, `'   '`, `'\t\n'`, `null`, or `undefined` throw a `TypeError` because `name.trim().length === 0` (or `typeof name !== 'string'`).
4. **Blank or unsupported `language`:** Passing `''`, `'   '`, or an unknown code throws a `RangeError` instead of silently falling back (only omitted/`undefined` triggers the JS default parameter).

## Files
- `example.js` — `greet` implementation
- `example.test.mjs` — `node:test` suite with `node:assert/strict` assertions

## Running the Tests
From the repository root:
```bash
node --test 07_Day_Functions/applied-labs/r54-t022/example.test.mjs
```
