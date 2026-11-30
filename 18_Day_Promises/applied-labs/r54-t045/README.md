# R54-T045 — Promise State Transitions (Failure & Recovery Lab)

Demonstrates explicit `idle` → `pending` → `ready` / `error` transitions with an injected async loader, showing failure followed by recovery both via **Retry** and via submitting a **new valid input** without restarting the session.

## Contract

1. Delayed success: `idle` → `pending` → `ready` with rendered data.
2. Rejection: `pending` → `error` with accessible error message and Retry button.
3. Recovery without restart:
   - Submitting the next valid input after an error transitions `error` → `pending` → `ready` with new data.
   - Clicking Retry on a transient failure transitions `error` → `pending` → `ready` without a live network.

## Run check

```sh
node 18_Day_Promises/applied-labs/r54-t045/check.mjs
```
