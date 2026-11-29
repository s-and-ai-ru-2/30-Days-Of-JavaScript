
# World Countries Search

Task ID: R54-T027

Day 25: World Countries Data Visualization

## Objective

Create a small country filtering application using
a local dataset, case-insensitive search and a
matching country count.

The application demonstrates recovery from an
empty search result without restarting the page.

## Local Dataset

- India
- Iceland
- Japan

No external API or live country dataset is required.

## Implementation

The search function converts the query and country
names to lowercase and uses the includes() method
to identify matching countries.

The browser interface updates the country list,
matching count and empty result message whenever
the search input changes.

## Expected Results

| Query | Expected countries | Count |
|---|---|---|
| Empty | India, Iceland, Japan | 3 |
| ia | India | 1 |
| INDIA | India | 1 |
| jap | Japan | 1 |
| xyz | No countries | 0 |
| ia after xyz | India | 1 |

## Failure and Recovery

Entering xyz produces an empty result and displays
the message "No countries found".

Entering ia immediately afterward restores India
and updates the matching count to one.

The recovery takes place in the same browser
session without reloading the application.

## Requirements

- Node.js
- npm
- Playwright
- Chromium

## Installation

From the lab directory:

    npm ci
    npx playwright install chromium

## Automated Testing

From the lab directory:

    node check.mjs

The automated checks verify:

1. Empty query.
2. Partial country name.
3. Case-insensitive search.
4. Japan search.
5. Empty result state.
6. Recovery after an empty result.
7. Clear search functionality.
8. Recovery without a page restart.
9. Absence of browser errors.

## Results

All nine test groups passed with exit code 0.

Actual results and environment versions are
recorded in work/R54-T027/ at the repository root.

## Files

- example.js: Country fixture and filtering function.
- index.html: Interactive browser application.
- check.mjs: Automated Playwright checks.
- package.json: Module and dependency configuration.
- package-lock.json: Locked dependency versions.

## Complexity

For n countries with a maximum name length L,
the filtering algorithm traverses all n countries.

The runtime also depends on the query length and
the substring matching implementation.

The output array requires O(n) space in the
worst case.