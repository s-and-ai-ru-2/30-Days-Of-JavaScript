# Applied lab R54-T037: iteration summary (consecutive runs)

> **Added activity.** This is not one of the original numbered Day 6 exercises.

It practises the explicit `for` loop from [Day 6: Loops](../../06_day_loops.md). The function counts how many times each symbol repeats in a row.

## Contract

| Input | Expected result |
| --- | --- |
| `'aaabbc'` | `[{symbol:'a',count:3},{symbol:'b',count:2},{symbol:'c',count:1}]` |
| `''` | `[]` |

## Published example

The test file reads the code block below from this README, runs it, and checks that it prints the output shown.

<!-- example:start -->
```js
const { countRuns } = require('./example.js')
console.log(JSON.stringify(countRuns('aaabbc')))
console.log(JSON.stringify(countRuns('')))
```
<!-- example:end -->

Output:

<!-- output:start -->
```text
[{"symbol":"a","count":3},{"symbol":"b","count":2},{"symbol":"c","count":1}]
[]
```
<!-- output:end -->

## Worked explanation: `'aaabbc'`

The loop keeps two pieces of state:

- `current` is the run being counted.
- `runs` holds the runs that are already closed.

On each character, the loop either adds 1 to `current` or closes it and starts a new run. When the loop ends, the last run is still open, so it is pushed after the loop.

<!-- trace:start -->
| i | ch | action | current after step | runs after step |
| --- | --- | --- | --- | --- |
| 0 | a | first symbol: start run | a×1 | (none) |
| 1 | a | same symbol: count + 1 | a×2 | (none) |
| 2 | a | same symbol: count + 1 | a×3 | (none) |
| 3 | b | new symbol: close run, start new | b×1 | a×3 |
| 4 | b | same symbol: count + 1 | b×2 | a×3 |
| 5 | c | new symbol: close run, start new | c×1 | a×3, b×2 |
<!-- trace:end -->

After the loop, `c×1` is pushed. The result is `a×3, b×2, c×1`. For the empty string the loop body never runs and `current` stays `null`, so the result is `[]`.

The test rebuilds this table from the real loop and compares it with the table above. If the code changes, the explanation must change too.

## Run it

```sh
node 06_Day_Loops/applied-labs/r54-t037/example.js
node --test 06_Day_Loops/applied-labs/r54-t037/example.test.mjs
```

You need Node.js 18 or newer. There are no other dependencies.
