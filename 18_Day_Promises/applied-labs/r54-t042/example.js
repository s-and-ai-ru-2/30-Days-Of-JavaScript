const LOCAL_FIXTURES = {
  countries: ['Finland', 'Sweden', 'Norway'],
  empty: [],
};

/**
 * Default local async loader (no live network).
 * Simulates a short delay and supports deterministic fixture keys.
 */
export function createDefaultLoader({ delayMs = 40 } = {}) {
  let failedOnce = false;
  return (key) =>
    new Promise((resolve, reject) => {
      setTimeout(() => {
        if (key === 'flaky' && !failedOnce) {
          failedOnce = true;
          reject(new Error('Simulated transient failure'));
          return;
        }
        if (key === 'flaky' && failedOnce) {
          resolve(['Recovered Item 1', 'Recovered Item 2']);
          return;
        }
        if (Object.prototype.hasOwnProperty.call(LOCAL_FIXTURES, key)) {
          resolve([...LOCAL_FIXTURES[key]]);
          return;
        }
        reject(new Error(`Unknown dataset key: "${key}"`));
      }, delayMs);
    });
}

export function initPromiseLab({ doc = document, loader = createDefaultLoader() } = {}) {
  const form = doc.getElementById('loader-form');
  const input = doc.getElementById('query');
  const retryBtn = doc.getElementById('retry-btn');
  const statusEl = doc.getElementById('status');
  const errorEl = doc.getElementById('error');
  const emptyEl = doc.getElementById('empty');
  const resultsEl = doc.getElementById('results');

  let lastKey = '';
  let requestSeq = 0;

  function setState(state) {
    statusEl.dataset.state = state;
    statusEl.textContent = `State: ${state}`;
  }

  function clearDataView() {
    resultsEl.innerHTML = '';
    emptyEl.hidden = true;
  }

  async function runLoad(rawKey) {
    const key = String(rawKey ?? '').trim();

    // Boundary: reject blank/whitespace input before invoking the async loader.
    if (key === '') {
      requestSeq += 1;
      setState('error');
      clearDataView();
      errorEl.textContent = 'Invalid input: please enter a non-empty dataset key.';
      errorEl.hidden = false;
      retryBtn.hidden = true;
      input.setAttribute('aria-invalid', 'true');
      return;
    }

    input.setAttribute('aria-invalid', 'false');
    lastKey = key;
    const seq = ++requestSeq;

    setState('pending');
    errorEl.textContent = '';
    errorEl.hidden = true;
    retryBtn.hidden = true;
    clearDataView();

    try {
      const items = await loader(key);
      if (seq !== requestSeq) return;

      setState('ready');
      if (!Array.isArray(items) || items.length === 0) {
        emptyEl.hidden = false;
        return;
      }

      for (const item of items) {
        const li = doc.createElement('li');
        li.textContent = String(item);
        resultsEl.appendChild(li);
      }
    } catch (err) {
      if (seq !== requestSeq) return;
      setState('error');
      errorEl.textContent = err?.message ?? 'Async load failed';
      errorEl.hidden = false;
      retryBtn.hidden = false;
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void runLoad(input.value);
  });

  retryBtn.addEventListener('click', () => {
    if (lastKey !== '') {
      void runLoad(lastKey);
    }
  });

  return { runLoad, setLoader: (nextLoader) => { loader = nextLoader; } };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.__promiseLab = initPromiseLab({ doc: document });
}
