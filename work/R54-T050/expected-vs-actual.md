# R54-T050 Inputs, Expected vs Actual Results

| Case | Input | Expected | Actual |
| --- | --- | --- | --- |
| Contract fixture | `['JS', 'js', 'Python']` | `counts: { js: 2, python: 1 }`, `uniqueTags: ['js', 'python']`, `uniqueCount: 2` | `counts: { js: 2, python: 1 }`, `uniqueTags: ['js', 'python']`, `uniqueCount: 2` (PASS) |
| Trimmed mixed case | `['  React ', 'REACT', 'node', 'Node  ', '']` | `counts: { react: 2, node: 2 }`, `uniqueCount: 2` | `counts: { react: 2, node: 2 }`, `uniqueCount: 2` (PASS) |
| Reference comparison | Multiple tag lists | `groupTags` matches `groupTagsReference` and `EXPECTED_RESULT_TABLE` | Exact match across all cases (PASS) |
| Non-array input | `'JS,js'` | Throws `TypeError` | Throws `TypeError` (PASS) |
