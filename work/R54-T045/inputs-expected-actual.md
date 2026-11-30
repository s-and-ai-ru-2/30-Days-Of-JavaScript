# R54-T045 — inputs, expected vs actual

| Input / action | Expected | Actual |
| --- | --- | --- |
| Submit `"countries"` (delayed loader) | `data-state="pending"` then `data-state="ready"` with `countries:ok` | matches (test 1) |
| Submit `"bad"` then `"cats"` without restart | `data-state="error"` (`Invalid key: bad`) then `data-state="ready"` (`cats:ok`) | matches (test 2) |
| Submit `"unstable"` then click Retry | `data-state="error"` with Retry, then `data-state="ready"` (`unstable:ok`) | matches (test 3) |
| Console / page errors | none | none (test 4) |

Full run log: `actual-output.txt` (exit code in `exit-code.txt`).
