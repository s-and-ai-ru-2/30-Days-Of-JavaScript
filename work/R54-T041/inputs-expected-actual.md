# R54-T041 — inputs, expected vs actual

| Input / action | Expected | Actual |
| --- | --- | --- |
| Submit `0` | `Fahrenheit: 32 °F`, output visible, no error | matches (test 1) |
| Submit `100` | `Fahrenheit: 212 °F` | matches (test 2) |
| Submit `-40` | `Fahrenheit: -40 °F` | matches (test 3) |
| Submit blank (`"   "`) | `[role="alert"]` visible, `aria-invalid="true"`, output hidden | matches (test 4) |
| Submit `0` after error | Error hidden, `aria-invalid="false"`, `Fahrenheit: 32 °F` | matches (test 5) |
| Console / page errors | none | none (test 6) |

Full run log: `actual-output.txt` (exit code in `exit-code.txt`).
