
# Locale-Based Number Formatter

Task ID: R54-T026
Day 20: Writing Clean Code

## Objective

Create a reusable JavaScript module that formats
numbers according to an explicitly specified locale.

The module can be imported without modifying the
DOM or initiating additional network requests.

## Public API

formatNumber(number, locale)

Parameters:
- number: The numerical value to format.
- locale: The regional formatting convention.

Returns the formatted number as a string.

## Example Results

| Number | Locale | Expected Output |
|---|---|---|
| 1234.5 | en-US | 1,234.5 |
| 1234.5 | de-DE | 1.234,5 |
| 1234567.5 | en-IN | 12,34,567.5 |

## Refactoring

The initial implementation created the number
formatter and formatted the number in one function.

The refactored implementation extracts formatter
creation into a private createFormatter() function.

The public API remains unchanged.

Before and after outputs were recorded and compared
to verify that the refactoring preserved behaviour.

## Requirements

- Node.js
- npm
- Playwright
- Chromium

## Installation

From this lab directory:

    npm ci
    npx playwright install chromium

## Run the Module Example

From this lab directory:

    node demo.mjs

## Automated Testing

From this lab directory:

    node check.mjs

The automated checks cover:

1. US number formatting.
2. German number formatting.
3. Indian number formatting.
4. Invalid input handling.
5. Recovery after invalid input.
6. Clean module import and public API.
7. Repeatability and behaviour preservation.
8. Absence of browser errors.

## Test Results

All eight test groups passed with exit code 0.

Test evidence is available in work/R54-T026/
at the repository root.

## Files

- example.js: Reusable formatting module.
- demo.mjs: Runnable module example.
- index.html: Interactive browser example.
- check.mjs: Automated Playwright checks.
- package.json: Module and dependency configuration.
- package-lock.json: Locked dependency versions.
