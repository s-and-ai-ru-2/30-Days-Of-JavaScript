
# Number Formatter and Input-Scale Experiment

Task ID: R54-T029

Day 20: Writing Clean Code

## Objective

Implement a reusable locale-based number formatter
and investigate its behaviour across three bounded
input sizes.

## Public API

- formatNumber(number, locale): Formats one number.
- formatBatch(numbers, locale): Formats an array
  of numbers and reports the operation count.

The module does not modify the DOM or initiate
network requests when imported.

## Expected Formatting Results

| Number | Locale | Output |
|---|---|---|
| 1234.5 | en-US | 1,234.5 |
| 1234.5 | de-DE | 1.234,5 |
| 1234567.5 | en-IN | 12,34,567.5 |

## Input-Scale Experiment

The experiment uses three bounded input sizes.

| Input Size | Expected Operations |
|---|---|
| 10 | 10 |
| 100 | 100 |
| 1000 | 1000 |

Each input requires one formatting call.

The automated checks compare every formatted
value against independently specified expected
results.

Actual operation counts are recorded rather than
imposing a machine-dependent execution time limit.

## Requirements

- Node.js
- npm
- Playwright
- Chromium

## Installation

From this lab directory:

    npm ci
    npx playwright install chromium

## Run the Example

    node demo.mjs

## Automated Testing

    node check.mjs

The automated tests verify:

1. Clean module import and public API.
2. Repeatable formatting.
3. Browser interface.
4. Input size 10.
5. Input size 100.
6. Input size 1000.
7. Absence of browser errors.

## Results

All seven automated test groups passed.

Actual and expected operation counts matched
for all three input sizes.

Test evidence and environment versions are
available in work/R54-T029/ at the repository root.

## Complexity

The algorithm performs exactly n formatting
operations for n input values.

For bounded numeric values and a fixed locale,
time complexity is O(n).

The output array requires O(n) space.
Auxiliary space is O(1), excluding the output.

## Files

- example.js: Reusable formatting module.
- demo.mjs: Runnable scale experiment.
- index.html: Interactive browser application.
- check.mjs: Automated Playwright tests.
- package.json: Dependency configuration.
- package-lock.json: Locked dependencies.
