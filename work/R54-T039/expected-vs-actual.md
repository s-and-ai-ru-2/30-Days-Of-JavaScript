| Input | Expected | Actual | Result |
| --- | --- | --- | --- |
| add "Write README", "Run check"; complete first; reload; filter Completed | exactly 1 item: "Write README" | exactly 1 item: "Write README" | PASS |
| storage = "{not json" then reload | reset notice, empty board, still usable | reset notice, empty board, still usable | PASS |
| storage = {version: 99} | reset notice, empty board, still usable | reset notice, empty board, still usable | PASS |
| storage = {version: 1, tasks: [{id: "x"}]} | reset notice, empty board, still usable | reset notice, empty board, still usable | PASS |
| 1 task (tasks / completed / interactions / renders / writes / listeners) | 1 / 0 / 1 / 1 / 1 / 3 | 1 / 0 / 1 / 1 / 1 / 3 | PASS |
| 10 tasks, complete evens | 10 / 5 / 15 / 15 / 15 / 3 | 10 / 5 / 15 / 15 / 15 / 3 | PASS |
| 50 tasks, complete evens | 50 / 25 / 75 / 75 / 75 / 3 | 50 / 25 / 75 / 75 / 75 / 3 | PASS |
| console errors / page errors | none | none | PASS |
cases exit code: 0
