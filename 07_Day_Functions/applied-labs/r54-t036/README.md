# Applied lab R54-T036: greeting with a default language

> **Added activity.** This is not one of the original numbered Day 7 exercises.

It practises the default parameters from [Day 7: Functions](../../07_day_functions.md).

## Contract

| Input | Expected result |
| --- | --- |
| `greet('Ada', 'en')` | `'Hello, Ada!'` |
| `greet('Ada')` (no language) | `'Hello, Ada!'` because the language defaults to `'en'` |
| `greet('   ')` (blank name) | throws `TypeError` |

## Refactor focus

1. **Start from a working version.** `greetOriginal` validates the name *and* builds the sentence in one function.
2. **Capture its behaviour.** The tests run every fixture case through `greetOriginal`.
3. **Extract one responsibility.** Name validation moves into `normalizeName`. `greet` now only builds the greeting. A test checks that `greet` and `greetOriginal` still give the same result for every case.

## Run it

```sh
node 07_Day_Functions/applied-labs/r54-t036/example.js
node --test 07_Day_Functions/applied-labs/r54-t036/example.test.mjs
```

You need Node.js 18 or newer for `node:test` and `node:assert/strict`. There are no other dependencies.
