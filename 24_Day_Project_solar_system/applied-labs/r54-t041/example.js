/**
 * Converts a Celsius number to Fahrenheit: F = (C * 9) / 5 + 32.
 * Normalizes -0 to 0.
 */
export function celsiusToFahrenheit(celsius) {
  const f = (celsius * 9) / 5 + 32;
  return Object.is(f, -0) ? 0 : f;
}

/**
 * Parses and validates raw string input from the temperature form.
 */
export function validateCelsiusInput(raw) {
  const trimmed = String(raw ?? '').trim();
  if (trimmed === '') {
    return { ok: false, error: 'Please enter a Celsius temperature.' };
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value)) {
    return { ok: false, error: 'Please enter a valid numeric temperature.' };
  }
  return { ok: true, value };
}

export function initTemperatureConverter(doc = document) {
  const form = doc.getElementById('temp-form');
  const input = doc.getElementById('celsius');
  const errorEl = doc.getElementById('error');
  const outputEl = doc.getElementById('output');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const check = validateCelsiusInput(input.value);
    if (!check.ok) {
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = check.error;
      errorEl.hidden = false;
      outputEl.textContent = '';
      outputEl.hidden = true;
      return;
    }

    input.setAttribute('aria-invalid', 'false');
    errorEl.textContent = '';
    errorEl.hidden = true;

    const fahrenheit = celsiusToFahrenheit(check.value);
    outputEl.textContent = `Fahrenheit: ${fahrenheit} °F`;
    outputEl.hidden = false;
  });
}

if (typeof document !== 'undefined') {
  initTemperatureConverter(document);
}
