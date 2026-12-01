# Evidence for R54-T049

This folder contains verification evidence for the organisation fork (`s-and-ai-ru-2/30-Days-Of-JavaScript`) only. Remove `work/R54-T049/` from any later upstream branch.

- `tool-versions.txt`: Node.js, npm, `@playwright/test`, git, and base commit versions.
- `check-output.txt`: Output and exit code (`0`) of `node 30_Day_Mini_project_final/applied-labs/r54-t049/check.mjs`.
- `expected-vs-actual.md`: Table comparing inputs, expected results, and actual Playwright results.
- `mutant-proof.txt`: Temporary one-line mutant test (`task.completed === false` instead of `task.completed === true`), showing `check.mjs` fails and exits non-zero (`1`).
