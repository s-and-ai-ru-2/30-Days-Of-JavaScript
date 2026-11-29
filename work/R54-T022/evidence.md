# Evidence: R54-T022

- Command: `node --test 07_Day_Functions/applied-labs/r54-t022/example.test.mjs`
- Node: v24.22.0

## Inputs & Expected vs Actual
- `greet('Ada', 'en')` -> expected `'Hello, Ada!'` (passed)
- `greet('Ada')` -> expected `'Hello, Ada!'` (passed)
- `greet('')` / `greet('   	
')` / `greet(null)` -> expected `TypeError` (passed)
- `greet('Ada', '')` / `greet('Ada', 'de')` -> expected `RangeError` (passed)

## Test Runner Output
```text
✔ returns greeting when explicit name and language are provided (0.378292ms)
✔ uses default language "en" when language is omitted or undefined (0.067625ms)
✔ trims surrounding whitespace on valid names (0.07925ms)
✔ rejects empty, whitespace-only, and non-string names (0.8895ms)
✔ rejects empty or unsupported explicit language values instead of silently defaulting (0.066084ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 46.342291
```
