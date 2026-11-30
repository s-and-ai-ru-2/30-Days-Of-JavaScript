# R54-T044 — inputs, expected vs actual

| Input / action | Expected | Actual |
| --- | --- | --- |
| Initial / empty query (`""`) | `Matching countries: 3`, `['India', 'Iceland', 'Japan']` | matches (test 1) |
| Query `"ia"` / `"IA"` | `Matching countries: 1`, `['India']` | matches (test 2) |
| Two isolated browser contexts | Identical output across both isolated runs | matches (test 3) |
| Console / page errors | none | none (test 4) |

Full run log: `actual-output.txt` (exit code in `exit-code.txt`).
