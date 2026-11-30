# R54-T042 — Promise State Transitions (Boundary Lab)

Demonstrates explicit `idle` → `pending` → `ready` / `error` state transitions using an injected async loader and local fixtures (no live network).

## Boundary Conditions

1. **Empty / whitespace input (`""`, `"   "`)**: Rejected immediately at the input boundary *before* invoking the async loader; transitions to `error` with `aria-invalid="true"` and an accessible alert.
2. **Empty result array (`[]`)**: Reaches `ready` (`data-state="ready"`) and displays `"No items returned for this query."` with `0` list items.
3. **Delayed success**: Enters `pending` while the promise is unsettled, then transitions to `ready` with rendered items.
4. **Rejection & retry**: Enters `error` on rejection and recovers to `ready` when Retry is clicked with the injected loader.

## Run check

```sh
node 18_Day_Promises/applied-labs/r54-t042/check.mjs
```
