# Applied Lab R54-T048: Rendered Frequency Chart

> **Added activity.** This is not one of the original numbered Day 26 exercises.

Practises data visualization rendering from [Day 26: World Countries Data Visualization 2](../../26_day_world_countries_data_visualization_2.md) by rendering both a proportional bar chart and an accessible `<table>` text alternative.

## Contract

For input `A=3, B=1, C=2` (`max = 3`):

| Label | Count | Relative Bar Width | Accessible Table Row |
| --- | --- | --- | --- |
| `A` | `3` | `100%` | `A \| 3 \| 100%` |
| `B` | `1` | `33.33%` | `B \| 1 \| 33.33%` |
| `C` | `2` | `66.67%` | `C \| 2 \| 66.67%` |

## Input-Scale Focus

The lab tests three bounded input sizes (`3`, `6`, and `12` entries) and repeated button clicks, verifying correctness of bars and table rows while reporting `renderCount`, `barOpsCount`, `tableRowOpsCount`, and constant `listenerCount` (`1` delegated click listener) without any speed threshold.

## Setup & Run Check

```sh
cd 26_Day_World_countries_data_visualization_2/applied-labs/r54-t048
npm ci
npx playwright install chromium
cd -
node 26_Day_World_countries_data_visualization_2/applied-labs/r54-t048/check.mjs
```
