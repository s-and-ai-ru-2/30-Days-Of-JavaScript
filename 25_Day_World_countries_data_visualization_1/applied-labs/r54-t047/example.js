// Applied lab R54-T047 (Day 25: World Countries Data Visualization 1)
// Added activity; not one of the original numbered exercises.
//
// Contract:
//   - Local country fixture: India, Iceland, Japan.
//   - Case-insensitive substring filter by country name and display matching count.
//   - Query "ia" -> India only (1 of 3).
//   - Empty query "" -> all three countries (3 of 3).
//   - Contribution focus: worked explanation from input -> intermediate state -> output,
//     and executable in the browser via Playwright check.mjs.

export const COUNTRIES_FIXTURE = Object.freeze([
  Object.freeze({ name: 'India', population: 1428627663, languages: ['Hindi', 'English'] }),
  Object.freeze({ name: 'Iceland', population: 382003, languages: ['Icelandic'] }),
  Object.freeze({ name: 'Japan', population: 123294513, languages: ['Japanese'] })
])

/**
 * Filters countries case-insensitively and returns a step-by-step state trace
 * from raw input through intermediate normalization/matching to final output.
 */
export function filterCountriesWithTrace(countries, rawQuery = '') {
  const inputQuery = String(rawQuery ?? '')
  const normalizedQuery = inputQuery.trim().toLowerCase()

  const evaluations = countries.map((country) => {
    const normalizedName = country.name.toLowerCase()
    const matched = normalizedQuery === '' ? true : normalizedName.includes(normalizedQuery)
    return {
      name: country.name,
      normalizedName,
      matched
    }
  })

  const matches = countries.filter((_, idx) => evaluations[idx].matched)

  return {
    inputQuery,
    normalizedQuery,
    evaluations,
    matches,
    matchCount: matches.length,
    totalCount: countries.length
  }
}

export function mountWorldFilterApp(root, countries = COUNTRIES_FIXTURE) {
  const queryInput = root.querySelector('#query')
  const clearButton = root.querySelector('#clear-btn')
  const matchCountEl = root.querySelector('#match-count')
  const listEl = root.querySelector('#country-list')
  const traceEl = root.querySelector('#trace-panel')

  function render() {
    const trace = filterCountriesWithTrace(countries, queryInput.value)

    matchCountEl.textContent = `${trace.matchCount} of ${trace.totalCount} countries`
    listEl.innerHTML = ''

    if (trace.matches.length === 0) {
      const emptyLi = document.createElement('li')
      emptyLi.className = 'empty-state'
      emptyLi.textContent = 'No matching countries'
      listEl.appendChild(emptyLi)
    } else {
      for (const country of trace.matches) {
        const li = document.createElement('li')
        li.className = 'country-item'
        li.textContent = `${country.name} — languages: ${country.languages.join(', ')}`
        li.dataset.country = country.name
        listEl.appendChild(li)
      }
    }

    const stepChecks = trace.evaluations
      .map((item) => `${item.normalizedName} includes "${trace.normalizedQuery}" => ${item.matched}`)
      .join('\n')

    traceEl.textContent = [
      `1. Input rawQuery: ${JSON.stringify(trace.inputQuery)}`,
      `2. Intermediate normalizedQuery: ${JSON.stringify(trace.normalizedQuery)}`,
      `3. Per-item evaluation:\n${stepChecks}`,
      `4. Output (${trace.matchCount} of ${trace.totalCount}): [${trace.matches.map((c) => c.name).join(', ')}]`
    ].join('\n\n')
  }

  queryInput.addEventListener('input', render)
  clearButton.addEventListener('click', () => {
    queryInput.value = ''
    render()
  })

  render()
  return { render }
}

if (typeof document !== 'undefined') {
  const appRoot = document.querySelector('#app')
  if (appRoot) {
    mountWorldFilterApp(appRoot)
  }
}
