# Evidence for R54-T040

This folder is coursework evidence for the organisation fork only. Remove it from any later upstream branch.

- `versions.txt`: the tools and base commit used.
- `cases.mjs` and `expected-vs-actual.md`: each contract input, with its expected and actual result.
- `check-output.txt`: output and exit code of `node --test 13_Day_Console_object_methods/applied-labs/r54-t040/example.test.mjs`.
- `failing-check-proof.txt`: the same check run on the temporary one-line mutant (`>=` changed to `>`). The focused boundary test fails there and the check exits non-zero.
