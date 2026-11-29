export const STORAGE_KEY = 'r54_t025_settings'
export const SETTINGS_VERSION = 1
export const ALLOWED_THEMES = ['light', 'dark']
export const DEFAULT_SETTINGS = Object.freeze({
  version: SETTINGS_VERSION,
  theme: 'light'
})

/**
 * Persists a versioned settings object to Web Storage.
 */
export function saveSettings(theme, storage = window.localStorage) {
  const safeTheme = ALLOWED_THEMES.includes(theme) ? theme : DEFAULT_SETTINGS.theme
  const payload = {
    version: SETTINGS_VERSION,
    theme: safeTheme
  }
  storage.setItem(STORAGE_KEY, JSON.stringify(payload))
  return payload
}

/**
 * Loads settings from Web Storage and recovers gracefully to DEFAULT_SETTINGS
 * when storage is empty, contains malformed JSON, or uses an unknown version.
 */
export function loadSettings(storage = window.localStorage) {
  const raw = storage.getItem(STORAGE_KEY)
  if (!raw) {
    return { ...DEFAULT_SETTINGS }
  }

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ...DEFAULT_SETTINGS }
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    parsed.version !== SETTINGS_VERSION ||
    !ALLOWED_THEMES.includes(parsed.theme)
  ) {
    return { ...DEFAULT_SETTINGS }
  }

  return {
    version: SETTINGS_VERSION,
    theme: parsed.theme
  }
}

export function initSettingsApp(root = document, storage = window.localStorage) {
  const themeValue = root.querySelector('#theme-value')
  const versionValue = root.querySelector('#version-value')
  const darkBtn = root.querySelector('#set-dark-btn')
  const lightBtn = root.querySelector('#set-light-btn')

  function render(settings) {
    if (themeValue) themeValue.textContent = settings.theme
    if (versionValue) versionValue.textContent = String(settings.version)
  }

  const initial = loadSettings(storage)
  render(initial)

  if (darkBtn) {
    darkBtn.addEventListener('click', () => {
      render(saveSettings('dark', storage))
    })
  }

  if (lightBtn) {
    lightBtn.addEventListener('click', () => {
      render(saveSettings('light', storage))
    })
  }

  return { render, load: () => loadSettings(storage), save: theme => saveSettings(theme, storage) }
}

if (typeof document !== 'undefined') {
  window.versionedStorageLab = initSettingsApp()
}
