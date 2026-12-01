# R54-T048 Inputs, Expected vs Actual Results

| Check | Input | Expected Result | Actual Result (Playwright Chromium) |
| --- | --- | --- | --- |
| Fixed frequency table | `A=3, B=1, C=2` | Bar widths `100%`, `33.33%`, `66.67%` (3:1:2 ratio) + matching table | Exact `100%`, `33.33%`, `66.67%` pixel ratios and table rows (PASS) |
| Bounded input sizes | Size 3, Size 6, Size 12 | Correct bar/row counts (`3`, `6`, `12`) and cumulative ops (`3`, `9`, `21`) | Exact counts reported, `listeners=1` (PASS) |
| Repeated interactions | 3 extra scale switches | `renders=6`, `listeners=1`, restores `3` bars | `renders=6`, `listeners=1`, `3` bars restored (PASS) |
| Runtime cleanliness | Session logs | `0` console/page errors | `[]` (`0` errors) (PASS) |
