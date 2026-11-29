
# Consecutive Symbol Counting

Task ID: R54-T030

Day 6: JavaScript Loops

## Objective

Count consecutive occurrences of symbols in a
string using an explicit loop.

The implementation is verified against an
independently defined expected-result table.

## Public API

countConsecutive(str)

Accepts a string and returns an array of objects.

Each object contains:

- symbol: The current character.
- count: The number of consecutive occurrences.

## Expected Results

| Input | Expected groups |
|---|---|
| aaabbc | a:3, b:2, c:1 |
| Empty string | Empty array |
| aabaa | a:2, b:1, a:2 |
| aaaa | a:4 |
| abc | a:1, b:1, c:1 |
| a | a:1 |
| 111223 | 1:3, 2:2, 3:1 |
| aaAA | a:2, A:2 |

## Algorithm

The algorithm traverses the string from left
to right using an explicit for-of loop.

If the current character matches the previous
symbol, its occurrence count increases.

When a different character is encountered,
the previous group is stored and a new group
is started.

The final group is stored after the loop ends.

An empty string returns an empty array.

## Independent Reference Comparison

The automated tests contain a manually defined
table of input strings and expected results.

Each actual output is compared against its
corresponding expected result using strict
deep equality.

The expected results do not depend on the
implementation being tested.

## Requirements

Node.js with the built-in node:test module.

No external dependencies are required.

## Run the Example

From the lab directory:

    node demo.mjs

## Automated Testing

From the lab directory:

    node --test example.test.mjs

## Results

All eight automated tests passed with
exit code 0.

Actual results, expected results, demonstration
output and environment versions are recorded
in work/R54-T030/ at the repository root.

## Complexity

Time complexity: O(n).

Auxiliary space complexity: O(1), excluding
the output array.

Output space complexity: O(n) in the worst case.

## Files

- example.js: Consecutive symbol counting function.
- example.test.mjs: Automated reference comparison.
- demo.mjs: Runnable example.
- package.json: JavaScript module configuration.
