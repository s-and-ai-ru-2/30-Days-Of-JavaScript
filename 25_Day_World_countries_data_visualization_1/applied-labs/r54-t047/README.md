# Applied Lab R54-T047: World-Data Filtering

> **Added activity.** This is not one of the original numbered Day 25 exercises.

Practises DOM rendering and country data filtering from [Day 25: World Countries Data Visualization 1](../../25_day_world_countries_data_visualization_1.md) using a local fixture (`India`, `Iceland`, `Japan`).

## Contract

| Input (`#query`) | Expected matching count | Expected countries |
| --- | --- | --- |
| `""` (empty) | `3 of 3 countries` | `India`, `Iceland`, `Japan` |
| `"ia"` | `1 of 3 countries` | `India` |
| `"IA"` (uppercase) | `1 of 3 countries` | `India` |
| `"xyz"` | `0 of 3 countries` | Empty state (`No matching countries`) |

## Worked Explanation: Input -> Intermediate State -> Output

1. **Input**: `rawQuery = "ia"`, `countries = [India, Iceland, Japan]`.
2. **Intermediate state**:
   - Normalize query with `inputQuery.trim().toLowerCase()` -> `"ia"`.
   - Evaluate each country name in lowercase:
     - `"india".includes("ia")` -> `true`
     - `"iceland".includes("ia")` -> `false`
     - `"japan".includes("ia")` -> `false`
3. **Output**: `matches = [India]`, `matchCount = 1`, `totalCount = 3`, rendered in `#country-list`, `#match-count`, and `#trace-panel`.

## Setup & Run Check

```sh
cd 25_Day_World_countries_data_visualization_1/applied-labs/r54-t047
npm ci
npx playwright install chromium
cd -
node 25_Day_World_countries_data_visualization_1/applied-labs/r54-t047/check.mjs
```
