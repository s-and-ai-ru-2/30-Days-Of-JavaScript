export const DEFAULT_COUNTRIES_FIXTURE = Object.freeze([
  Object.freeze({ name: 'India', capital: 'New Delhi', population: 1380004385 }),
  Object.freeze({ name: 'Iceland', capital: 'Reykjavik', population: 366425 }),
  Object.freeze({ name: 'Japan', capital: 'Tokyo', population: 125836021 }),
]);

export function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
  };
}

export function filterCountries(fixture, rawQuery = '') {
  const q = String(rawQuery ?? '').trim().toLowerCase();
  if (q === '') return [...fixture];
  return fixture.filter((country) => country.name.toLowerCase().includes(q));
}

export function initCountryFilter({
  doc = document,
  fixture = DEFAULT_COUNTRIES_FIXTURE,
  storage = createMemoryStorage(),
} = {}) {
  const input = doc.getElementById('country-query');
  const countEl = doc.getElementById('match-count');
  const listEl = doc.getElementById('country-list');

  function render(query) {
    storage.setItem('lastQuery', query);
    const matches = filterCountries(fixture, query);
    countEl.textContent = `Matching countries: ${matches.length}`;
    listEl.innerHTML = '';
    for (const country of matches) {
      const li = doc.createElement('li');
      li.textContent = country.name;
      listEl.appendChild(li);
    }
    return matches;
  }

  input.addEventListener('input', () => {
    render(input.value);
  });

  const saved = storage.getItem('lastQuery') ?? '';
  input.value = saved;
  render(saved);

  return { render };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.__countryFilter = initCountryFilter({ doc: document });
}
