# R54-T044 — World-Data Filtering (Deterministic Fixture Lab)

Filters a supplied local country fixture (`India`, `Iceland`, `Japan`) by case-insensitive name and displays the matching count, using injected storage and repeatable local fixtures.

## Contract

| Query | Expected Countries | Expected Count |
| --- | --- | --- |
| `""` (empty) | `India`, `Iceland`, `Japan` | `Matching countries: 3` |
| `"ia"` | `India` | `Matching countries: 1` |
| `"IA"` | `India` | `Matching countries: 1` |

Two isolated browser runs produce identical results.

## Run check

```sh
node 25_Day_World_countries_data_visualization_1/applied-labs/r54-t044/check.mjs
```
