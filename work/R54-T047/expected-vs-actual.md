# R54-T047 Inputs, Expected vs Actual Results

| Input (`#query`) | Expected Result | Actual Result (Playwright Chromium) |
| --- | --- | --- |
| `""` (empty) | `3 of 3 countries`: `India`, `Iceland`, `Japan` | `3 of 3 countries`: `['India', 'Iceland', 'Japan']` (PASS) |
| `"ia"` | `1 of 3 countries`: `India` only + trace `india includes "ia" => true` | `1 of 3 countries`: `['India']`, trace verified (PASS) |
| `"IA"` (case-insensitive) | `1 of 3 countries`: `India` only | `1 of 3 countries`: `['India']` (PASS) |
| `"xyz"` | `0 of 3 countries`: `No matching countries` | `0 of 3 countries`: `No matching countries` (PASS) |
| Clear button click | `3 of 3 countries`: `India`, `Iceland`, `Japan` | `3 of 3 countries`: `['India', 'Iceland', 'Japan']` (PASS) |
| Console/page errors | `0` errors | `[]` (`0` errors) (PASS) |
