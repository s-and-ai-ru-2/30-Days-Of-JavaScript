# Applied lab R54-T040: diagnostic separation with an injected logger

> **Added activity.** This is not one of the original numbered Day 13 exercises.

It builds on the console methods from [Day 13: Console object methods](../../13_day_console_object_methods.md). The function does not call `console` directly. Instead, it takes a `logger` as an option. You can pass in `console`, a test spy, or nothing.

## Contract

`checkoutTotal(total, { logger })` gives 10% off orders of 100 or more.

| Input | Expected result |
| --- | --- |
| `checkoutTotal(150, { logger: spy })` | `135`, and the spy receives `{ event: 'checkout.discount', total: 150, eligible: true, result: 135 }` |
| `checkoutTotal(150)` (logger disabled) | `135`, the same result, and nothing is logged |
| `checkoutTotal(100)` / `checkoutTotal(99.99)` | `90` / `99.99` |

## Regression focus: the mutant

The decisive condition is `total >= DISCOUNT_THRESHOLD`. To check the tests, I made a temporary one-line mutant that changed it to `total > DISCOUNT_THRESHOLD`.

- The focused test `boundary: exactly 100 is eligible, 99.99 is not` passes on the correct code.
- On the mutant, the same test fails, because 100 is no longer discounted.

The mutant was not committed. It was applied to a throwaway copy, and the failing run is recorded in the coursework evidence (`work/R54-T040/failing-check-proof.txt`).

## Run it

```sh
node 13_Day_Console_object_methods/applied-labs/r54-t040/example.js
node --test 13_Day_Console_object_methods/applied-labs/r54-t040/example.test.mjs
```

You need Node.js 18 or newer (the tests use `t.mock`). There are no other dependencies.
