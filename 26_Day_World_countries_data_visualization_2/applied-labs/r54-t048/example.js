// Applied lab R54-T048 (Day 26: World Countries Data Visualization 2)
// Added activity; not one of the original numbered exercises.
//
// Contract:
//   - Render a bar chart from a fixed frequency table with readable labels and a text alternative.
//   - Counts A=3, B=1, C=2 produce corresponding relative bar sizes (100%, 33.33%, 66.67%)
//     and an accessible table with the same values.
//   - Contribution focus: Check three bounded input sizes (3, 6, 12 entries) and repeated
//     interaction counts; assert correctness and report operation/render/listener counts
//     without imposing a speed threshold.

export const BOUNDED_FIXTURES = Object.freeze({
  small: Object.freeze([
    Object.freeze({ label: 'A', count: 3 }),
    Object.freeze({ label: 'B', count: 1 }),
    Object.freeze({ label: 'C', count: 2 })
  ]),
  medium: Object.freeze([
    Object.freeze({ label: 'A', count: 3 }),
    Object.freeze({ label: 'B', count: 1 }),
    Object.freeze({ label: 'C', count: 2 }),
    Object.freeze({ label: 'D', count: 6 }),
    Object.freeze({ label: 'E', count: 4 }),
    Object.freeze({ label: 'F', count: 0 })
  ]),
  large: Object.freeze(
    Array.from({ length: 12 }, (_, idx) =>
      Object.freeze({ label: `Tag-${idx + 1}`, count: ((idx * 3 + 2) % 7) + 1 })
    )
  )
})

export function computeBarLayout(entries) {
  const maxCount = entries.reduce((max, item) => Math.max(max, item.count), 0)
  return entries.map((item) => {
    const ratio = maxCount === 0 ? 0 : item.count / maxCount
    const widthPercent = Number((ratio * 100).toFixed(2))
    return {
      label: item.label,
      count: item.count,
      ratio,
      widthPercent
    }
  })
}

export function mountFrequencyChartApp(root) {
  const controlsEl = root.querySelector('#scale-controls')
  const chartEl = root.querySelector('#chart')
  const tableBodyEl = root.querySelector('#freq-table tbody')
  const metricsEl = root.querySelector('#metrics')

  const metrics = {
    renderCount: 0,
    barOpsCount: 0,
    tableRowOpsCount: 0,
    listenerCount: 0,
    lastInputSize: 0
  }

  function renderEntries(entries) {
    const layout = computeBarLayout(entries)
    chartEl.innerHTML = ''
    tableBodyEl.innerHTML = ''

    for (const item of layout) {
      const row = document.createElement('div')
      row.className = 'bar-row'
      row.dataset.label = item.label

      const labelEl = document.createElement('span')
      labelEl.className = 'bar-label'
      labelEl.textContent = item.label

      const trackEl = document.createElement('div')
      trackEl.className = 'bar-track'

      const fillEl = document.createElement('div')
      fillEl.className = 'bar-fill'
      fillEl.style.width = `${item.widthPercent}%`
      fillEl.dataset.label = item.label
      fillEl.dataset.count = String(item.count)
      fillEl.dataset.widthPercent = String(item.widthPercent)

      const countEl = document.createElement('span')
      countEl.className = 'bar-value'
      countEl.textContent = `${item.count} (${item.widthPercent}%)`

      trackEl.appendChild(fillEl)
      row.append(labelEl, trackEl, countEl)
      chartEl.appendChild(row)
      metrics.barOpsCount += 1

      const tr = document.createElement('tr')
      tr.dataset.label = item.label
      const tdLabel = document.createElement('td')
      tdLabel.textContent = item.label
      const tdCount = document.createElement('td')
      tdCount.textContent = String(item.count)
      const tdRel = document.createElement('td')
      tdRel.textContent = `${item.widthPercent}%`
      tr.append(tdLabel, tdCount, tdRel)
      tableBodyEl.appendChild(tr)
      metrics.tableRowOpsCount += 1
    }

    metrics.renderCount += 1
    metrics.lastInputSize = layout.length
    metricsEl.textContent =
      `renders=${metrics.renderCount}, barOps=${metrics.barOpsCount}, ` +
      `tableRowOps=${metrics.tableRowOpsCount}, listeners=${metrics.listenerCount}, ` +
      `lastInputSize=${metrics.lastInputSize}`
  }

  // Single delegated click listener for all scale buttons so listenerCount stays O(1).
  controlsEl.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-scale]')
    if (!button) return
    const scaleName = button.dataset.scale
    const fixture = BOUNDED_FIXTURES[scaleName]
    if (fixture) {
      renderEntries(fixture)
    }
  })
  metrics.listenerCount += 1

  renderEntries(BOUNDED_FIXTURES.small)

  return {
    renderEntries,
    getMetrics: () => ({ ...metrics })
  }
}

if (typeof document !== 'undefined') {
  const appRoot = document.querySelector('#app')
  if (appRoot) {
    window.__chartLab = mountFrequencyChartApp(appRoot)
  }
}
