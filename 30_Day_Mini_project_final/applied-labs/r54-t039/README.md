# Applied lab R54-T039: task board with state restoration

> **Added activity.** This is not one of the original numbered Day 30 exercises.

This is a small capstone for [Day 30](../../30_day_mini_project_final.md). It is a browser task board that brings together DOM rendering, events and `localStorage`. You can add, complete and filter tasks. The board saves its state under a versioned key and restores it after a reload.

## Contract

| Input | Expected result |
| --- | --- |
| Add "Write README" and "Run check", complete "Write README", reload, click **Completed** | exactly one task appears: "Write README" |
| Saved data is invalid JSON, has an unknown `version`, or has a bad task shape | the board resets with a notice, keeps working, and the next save is `version: 1` |

Saved format (`localStorage["taskboard"]`):

```json
{ "version": 1, "tasks": [{ "id": 1, "title": "Write README", "done": true }], "filter": "completed" }
```

## Input-scale experiment

The check runs the board with **1, 10 and 50 tasks**, completing every even-numbered one. It reports how much work the page did, not how long it took:

| tasks | completed | interactions | renders | storage writes | listeners |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 1 | 1 | 1 | 3 |
| 10 | 5 | 15 | 15 | 15 | 3 |
| 50 | 25 | 75 | 75 | 75 | 3 |

Each interaction causes exactly one render and one storage write. The listener count stays at 3 for any number of tasks, because events are delegated to the form, the list and the filter group. The page exposes these counts as `window.__taskboardStats`. There is no speed threshold.

## Run it

You need Node.js 18 or newer. The dependency versions are locked in `package-lock.json` (`@playwright/test` 1.65.1).

```sh
cd 30_Day_Mini_project_final/applied-labs/r54-t039
npm ci
npx playwright install chromium
cd -
node 30_Day_Mini_project_final/applied-labs/r54-t039/check.mjs
```

`check.mjs` serves this folder on `127.0.0.1` and launches and closes Chromium. It checks the contract with Playwright `expect` assertions. It fails if the page logs a `console.error` or throws an uncaught error, and it exits non-zero on any failure. All data is local, with no live APIs.

To try the board by hand, serve the folder (for example `npx serve` or `python3 -m http.server`) and open `index.html`.
