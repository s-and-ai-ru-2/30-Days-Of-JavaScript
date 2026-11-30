| Input | Expected | Actual | Result |
| --- | --- | --- | --- |
| `checkoutTotal(150, { logger: spy })` | `135` | `135` | PASS |
| `spy events after that call` | `[{"event":"checkout.discount","total":150,"eligible":true,"result":135}]` | `[{"event":"checkout.discount","total":150,"eligible":true,"result":135}]` | PASS |
| `checkoutTotal(150) (logger disabled)` | `135` | `135` | PASS |
| `checkoutTotal(100, { logger: null })` | `90` | `90` | PASS |
| `checkoutTotal(99.99)` | `99.99` | `99.99` | PASS |
cases exit code: 0
