# Applied Lab R54-T049: Capstone State Restoration (Regression-Focused Lab)

> **Added activity.** This is not one of the original numbered Day 30 exercises.

Practises DOM interactions, state filtering, and versioned `localStorage` persistence from [Day 30: Mini Project Final](../../30_day_mini_project_final.md).

## Contract

1. Add two tasks (`Write regression test`, `Document localStorage schema`), complete the first task, reload the page, and select **Completed** -> only `Write regression test` appears (`Showing 1 of 2 tasks`).
2. Selecting **Active** shows only `Document localStorage schema`.
3. Corrupt JSON or an unknown schema `version` (e.g. `99`) in `localStorage` clears the corrupt payload, shows `#storage-notice`, and resets cleanly so new tasks can still be added.

## Regression / One-Line Mutant Focus

In `example.js`, the decisive condition for filtering completed tasks is:

```js
return tasks.filter((task) => task.completed === true)
```

A temporary one-line mutant (`task.completed === false`) causes `check.mjs` to fail on the focused `expect(completedTitles).toEqual(['Write regression test'])` assertion and exit with code `1`. See `work/R54-T049/mutant-proof.txt` for the captured mutant test run.

## Setup & Run Check

```sh
cd 30_Day_Mini_project_final/applied-labs/r54-t049
npm ci
npx playwright install chromium
cd -
node 30_Day_Mini_project_final/applied-labs/r54-t049/check.mjs
```
