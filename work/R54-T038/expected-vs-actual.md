| Input | Expected | Actual | Result |
| --- | --- | --- | --- |
| `classifyScore(39)` | fail | fail | PASS |
| `classifyScore(40)` | pass | pass | PASS |
| `classifyScore(74)` | pass | pass | PASS |
| `classifyScore(75)` | distinction | distinction | PASS |
| `classifyScore(-1)` | throws RangeError | throws RangeError | PASS |
| `classifyScore(101)` | throws RangeError | throws RangeError | PASS |
| `grader.submit(101).status` | error | error | PASS |
| `then same grader.submit(75).grade` | distinction | distinction | PASS |
cases exit code: 0
