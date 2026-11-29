/**
 * Returns a fresh, deterministic local fixture array for repeatable runs.
 */
export function createFixtureItems() {
  return [
    { id: 1, title: 'Read lesson', done: false },
    { id: 2, title: 'Write code', done: false },
    { id: 3, title: 'Run tests', done: false }
  ]
}

/**
 * Immutably replaces the item matching targetId using an optional injected clock
 * so runs remain deterministic across isolated executions.
 * Untouched items retain their exact object references.
 */
export function replaceItemById(items, targetId, replacement, { now = () => '2026-01-01T00:00:00.000Z' } = {}) {
  return items.map(item => {
    if (item.id !== targetId) {
      return item
    }
    return {
      ...item,
      ...replacement,
      id: item.id,
      updatedAt: now()
    }
  })
}
