const LOCAL_RESOURCES = {
  countries: ['Finland', 'Sweden', 'Norway'],
  cats: ['Abyssinian', 'Aegean'],
};

export function createRecoveryLoader({ delayMs = 40 } = {}) {
  let transientFailed = false;
  return (key) =>
    new Promise((resolve, reject) => {
      setTimeout(() => {
        if (key === 'unstable' && !transientFailed) {
          transientFailed = true;
          reject(new Error('Transient local fixture failure'));
          return;
        }
        if (key === 'unstable' && transientFailed) {
          resolve(['Recovered Record']);
          return;
        }
        if (Object.prototype.hasOwnProperty.call(LOCAL_RESOURCES, key)) {
          resolve([...LOCAL_RESOURCES[key]]);
          return;
        }
        reject(new Error(`Missing local resource: "${key}"`));
      }, delayMs);
    });
}

export function initRecoveryLab({ doc = document, loader = createRecoveryLoader() } = {}) {
  const form = doc.getElementById('loader-form');
  const input = doc.getElementById('resource');
  const retryBtn = doc.getElementById('retry-btn');
  const statusEl = doc.getElementById('status');
  const errorEl = doc.getElementById('error');
  const resultsEl = doc.getElementById('results');

  let lastKey = '';
  let requestSeq = 0;

  function setState(state) {
    statusEl.dataset.state = state;
    statusEl.textContent = `State: ${state}`;
  }

  async function loadResource(rawKey) {
    const key = String(rawKey ?? '').trim();
    lastKey = key;
    const seq = ++requestSeq;

    setState('pending');
    errorEl.textContent = '';
    errorEl.hidden = true;
    retryBtn.hidden = true;
    resultsEl.innerHTML = '';

    try {
      const data = await loader(key);
      if (seq !== requestSeq) return;
      setState('ready');
      for (const item of data) {
        const li = doc.createElement('li');
        li.textContent = String(item);
        resultsEl.appendChild(li);
      }
    } catch (err) {
      if (seq !== requestSeq) return;
      setState('error');
      errorEl.textContent = err?.message ?? 'Load failed';
      errorEl.hidden = false;
      retryBtn.hidden = false;
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void loadResource(input.value);
  });

  retryBtn.addEventListener('click', () => {
    void loadResource(lastKey);
  });

  return { loadResource, setLoader: (nextLoader) => { loader = nextLoader; } };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.__recoveryLab = initRecoveryLab({ doc: document });
}
