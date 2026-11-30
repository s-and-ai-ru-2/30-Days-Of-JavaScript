export const CHARACTER_DATASET = Object.freeze([
  Object.freeze({ id: 'c10', name: 'Alpha Glow', order: 10 }),
  Object.freeze({ id: 'c2', name: 'Alpha Pulse', order: 2 }),
  Object.freeze({ id: 'c1', name: 'Beta Fade', order: 1 }),
  Object.freeze({ id: 'c20', name: 'Alpha Wave', order: 20 }),
  Object.freeze({ id: 'c3', name: 'Gamma Spin', order: 3 }),
]);

/**
 * Pure composition: case-insensitive filter followed by numeric sort.
 * Invariant: never mutates `items`; numeric order 2 always precedes 10 in `asc`.
 */
export function selectAndSort(items, query = '', direction = 'asc') {
  const normalized = String(query ?? '').trim().toLowerCase();
  const filtered = normalized === ''
    ? [...items]
    : items.filter((item) => item.name.toLowerCase().includes(normalized));

  const factor = direction === 'desc' ? -1 : 1;
  return filtered.sort((a, b) => (Number(a.order) - Number(b.order)) * factor);
}

export function initSearchSortLab(doc = document, dataset = CHARACTER_DATASET) {
  const searchEl = doc.getElementById('search');
  const sortEl = doc.getElementById('sort-dir');
  const listEl = doc.getElementById('list');
  const countEl = doc.getElementById('count');

  function render() {
    const view = selectAndSort(dataset, searchEl.value, sortEl.value);
    listEl.innerHTML = '';
    for (const item of view) {
      const li = doc.createElement('li');
      li.dataset.order = String(item.order);
      li.textContent = `${item.name} (#${item.order})`;
      listEl.appendChild(li);
    }
    countEl.textContent = `Showing ${view.length} of ${dataset.length} items`;
  }

  searchEl.addEventListener('input', render);
  sortEl.addEventListener('change', render);
  render();

  return { render };
}

if (typeof document !== 'undefined') {
  initSearchSortLab(document);
}
