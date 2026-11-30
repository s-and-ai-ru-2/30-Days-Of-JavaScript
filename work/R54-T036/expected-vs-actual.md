| Input | Expected | Actual | Result |
| --- | --- | --- | --- |
| `greet('Ada', 'en')` | Hello, Ada! | Hello, Ada! | PASS |
| `greet('Ada')` | Hello, Ada! | Hello, Ada! | PASS |
| `greet('   ')` | throws TypeError | throws TypeError | PASS |
| `greet('')` | throws TypeError | throws TypeError | PASS |
cases exit code: 0
