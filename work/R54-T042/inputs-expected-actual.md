# R54-T042 — inputs, expected vs actual

| Input / action | Expected | Actual |
| --- | --- | --- |
| Submit `"   "` (blank) | `data-state="error"`, `aria-invalid="true"`, alert visible, no Retry button | matches (test 1) |
| Submit `"planets"` with delayed loader | `data-state="pending"` then `data-state="ready"` with `planets-A`, `planets-B` | matches (test 2) |
| Submit `"empty-set"` returning `[]` | `data-state="ready"`, `0` rows, empty message visible | matches (test 3) |
| Submit `"mars"` failing then click Retry | `data-state="error"` with alert & Retry; Retry -> `data-state="ready"` with `mars-recovered` | matches (test 4) |
| Console / page errors | none | none (test 5) |

Full run log: `actual-output.txt` (exit code in `exit-code.txt`).
