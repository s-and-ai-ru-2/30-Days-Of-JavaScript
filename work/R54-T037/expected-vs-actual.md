| Input | Expected | Actual | Result |
| --- | --- | --- | --- |
| `'aaabbc'` | `[{"symbol":"a","count":3},{"symbol":"b","count":2},{"symbol":"c","count":1}]` | `[{"symbol":"a","count":3},{"symbol":"b","count":2},{"symbol":"c","count":1}]` | PASS |
| `''` | `[]` | `[]` | PASS |
| `'abca'` | `[{"symbol":"a","count":1},{"symbol":"b","count":1},{"symbol":"c","count":1},{"symbol":"a","count":1}]` | `[{"symbol":"a","count":1},{"symbol":"b","count":1},{"symbol":"c","count":1},{"symbol":"a","count":1}]` | PASS |
cases exit code: 0
