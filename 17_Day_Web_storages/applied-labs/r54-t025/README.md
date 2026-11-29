# R54-T025 — Day 17 Applied Lab: Versioned Local Storage

## Goal
Save a versioned settings object in `localStorage` and recover gracefully from missing, malformed, or version-mismatched storage entries.

## Worked Explanation (Input → Intermediate State → Output)
Default settings are `{ version: 1, theme: 'light' }` stored under key `r54_t025_settings`.

1. **Missing storage:**
   - **Input:** `localStorage.getItem('r54_t025_settings')` is `null`.
   - **Intermediate state:** Early guard detects `!raw`.
   - **Output:** `{ version: 1, theme: 'light' }`.
2. **Valid stored theme:**
   - **Input:** `saveSettings('dark')` writes `'{"version":1,"theme":"dark"}'`.
   - **Intermediate state:** `JSON.parse(raw)` produces `{ version: 1, theme: 'dark' }`; `parsed.version === 1` and `'dark'` is in `ALLOWED_THEMES`.
   - **Output:** `{ version: 1, theme: 'dark' }` reloads after page refresh.
3. **Malformed JSON:**
   - **Input:** `localStorage.setItem('r54_t025_settings', '{corrupted-json')`.
   - **Intermediate state:** `JSON.parse(raw)` throws `SyntaxError`, caught by `try/catch`.
   - **Output:** Falls back cleanly to `{ version: 1, theme: 'light' }` without throwing.
4. **Unknown version:**
   - **Input:** `localStorage.setItem('r54_t025_settings', '{"version":99,"theme":"dark"}')`.
   - **Intermediate state:** `JSON.parse(raw)` succeeds, but `parsed.version !== 1`.
   - **Output:** Rejected by schema check; falls back to `{ version: 1, theme: 'light' }`.

## Files
- `example.js` — `saveSettings`, `loadSettings`, and `initSettingsApp`
- `index.html` — local browser page wired to `example.js`
- `check.mjs` — Playwright Chromium test exercising all states on `localhost`

## Running the Check
From the repository root:
```bash
node 17_Day_Web_storages/applied-labs/r54-t025/check.mjs
```
