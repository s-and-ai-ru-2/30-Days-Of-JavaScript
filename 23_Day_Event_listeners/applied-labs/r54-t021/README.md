# R54-T021 — Day 23 Applied Lab: Event Lifecycle

## Goal
Attach a button click handler once, expose an explicit `cleanup()` function, and verify both mouse click and keyboard activation (`Enter` / `Space` on a native `<button type="button">`).

## Contribution Focus
Implements the exact behavior from the contract with the smallest useful complete example:
- One click increments the counter by `1`.
- Calling `mount()` multiple times (remounting) runs `cleanup()` first so duplicate handlers are never attached.
- Calling `cleanup()` removes the listener so subsequent clicks or keyboard activations cause no further updates.

## Files
- `example.js` — `createEventCounter` controller and DOM bootstrap
- `index.html` — minimal local page hosting the example
- `check.mjs` — Playwright Chromium verification script

## Running the Check
From the repository root:
```bash
node 23_Day_Event_listeners/applied-labs/r54-t021/check.mjs
```
