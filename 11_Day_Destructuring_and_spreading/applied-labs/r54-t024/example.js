/**
 * Merges default configuration values with explicit overrides using object
 * destructuring defaults so defined falsy overrides (0, false, '') are kept,
 * while omitted or undefined keys fall back to defaults.
 */
export function mergeConfig(defaults, overrides = {}) {
  const {
    limit: defaultLimit,
    enabled: defaultEnabled,
    ...restDefaults
  } = defaults

  const {
    limit = defaultLimit,
    enabled = defaultEnabled,
    ...restOverrides
  } = overrides ?? {}

  const mergedRest = { ...restDefaults }
  for (const [key, value] of Object.entries(restOverrides)) {
    if (value !== undefined) {
      mergedRest[key] = value
    }
  }

  return {
    ...mergedRest,
    limit,
    enabled
  }
}

/**
 * Applies a short sequence of override patches starting from initial defaults,
 * returning each intermediate state without mutating prior objects.
 */
export function applyConfigSequence(defaults, steps) {
  let current = mergeConfig(defaults)
  const history = [current]

  for (const stepOverrides of steps) {
    current = mergeConfig(current, stepOverrides)
    history.push(current)
  }

  return history
}
