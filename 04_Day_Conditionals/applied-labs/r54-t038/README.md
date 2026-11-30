# Applied lab R54-T038: score classification with failure and recovery

> **Added activity.** This is not one of the original numbered Day 4 exercises.

It practises the `if / else if / else` chain from [Day 4: Conditionals](../../04_day_conditionals.md).

## Contract

| Score | Expected result |
| --- | --- |
| below 40 (for example `39`) | `'fail'` |
| 40 to 74 (for example `40`, `74`) | `'pass'` |
| 75 to 100 (for example `75`) | `'distinction'` |
| outside 0..100, or not a number (for example `101`, `-1`, `'75'`) | rejected with `RangeError` |

## Failure and recovery

`createGrader()` returns one long-lived grader:

1. It starts in the `empty` state.
2. `submit(101)` puts it in the `error` state with a message, and `grade` is `null`.
3. `submit(75)` on the **same** grader, with no restart, returns `{ status: 'ok', grade: 'distinction', error: null }`.

The `history` keeps both steps, so you can see the error and the recovery in order.

## Run it

```sh
node 04_Day_Conditionals/applied-labs/r54-t038/example.js
node --test 04_Day_Conditionals/applied-labs/r54-t038/example.test.mjs
```

You need Node.js 18 or newer. There are no other dependencies.
