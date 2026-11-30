# R54-T043 — inputs, expected vs actual

| Input / action | Expected | Actual |
| --- | --- | --- |
| Initial load (`""`, `asc`) | Orders `[1, 2, 3, 10, 20]` (`2` before `10`), `Showing 5 of 5 items` | matches (test 1) |
| Query `"ALPHA"` | Orders `[2, 10, 20]` (`Alpha Pulse (#2)`, `Alpha Glow (#10)`, `Alpha Wave (#20)`) | matches (test 2) |
| Sort `desc` -> query `"beta"` -> reset `""` & `asc` | `[20, 10, 2]` -> `[1]` -> `[1, 2, 3, 10, 20]` | matches (test 3) |
| Console / page errors | none | none (test 4) |

Full run log: `actual-output.txt` (exit code in `exit-code.txt`).
