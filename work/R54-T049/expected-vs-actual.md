# R54-T049 Inputs, Expected vs Actual Results

| Check | Input | Expected Result | Actual Result (Playwright Chromium) |
| --- | --- | --- | --- |
| Add, complete, reload, filter | Add 2 tasks, complete 1st, reload, click **Completed** | Only `Write regression test` shown (`Showing 1 of 2 tasks`) | `['Write regression test']`, `Showing 1 of 2 tasks` (PASS) |
| Active filter | Click **Active** | Only `Document localStorage schema` shown | `['Document localStorage schema']` (PASS) |
| Corrupt JSON | `localStorage` = `"{not valid json"` + reload | Resets with `#storage-notice`, allows adding tasks | Notice shown, empty list, new task added cleanly (PASS) |
| Unsupported version | `localStorage` = `{"version":99,"tasks":[...]}` + reload | Resets with `#storage-notice` | Notice shown, empty list (PASS) |
| One-line mutant | Replace `task.completed === true` with `task.completed === false` | Focused regression test fails (`exit 1`) | Failed with `exit 1` (see `mutant-proof.txt`) |
| Console/page errors | Session logs | `0` errors | `[]` (`0` errors) (PASS) |
