// R54-T041 check — run with: node 24_Day_Project_solar_system/applied-labs/r54-t041/check.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = dirname(fileURLToPath(import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = http.createServer(async (req, res) => {
  const path = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'text/plain' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

const results = [];
async function test(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`  ok  ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error });
    console.log(`  FAIL ${name}\n       ${error.message}`);
  }
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const problems = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  await page.goto(url);

  const submitValue = async (val) => {
    await page.fill('#celsius', val);
    await page.click('button[type="submit"]');
  };

  await test('converts 0 °C to 32 °F', async () => {
    await submitValue('0');
    assert.equal(await page.locator('#output').textContent(), 'Fahrenheit: 32 °F');
    assert.equal(await page.locator('#output').isVisible(), true);
    assert.equal(await page.locator('#error').isVisible(), false);
  });

  await test('converts 100 °C to 212 °F', async () => {
    await submitValue('100');
    assert.equal(await page.locator('#output').textContent(), 'Fahrenheit: 212 °F');
  });

  await test('converts -40 °C to -40 °F', async () => {
    await submitValue('-40');
    assert.equal(await page.locator('#output').textContent(), 'Fahrenheit: -40 °F');
  });

  await test('blank input shows accessible error and hides output', async () => {
    await submitValue('   ');
    const errorLoc = page.locator('[role="alert"]');
    assert.equal(await errorLoc.isVisible(), true);
    assert.match(await errorLoc.textContent(), /enter a celsius temperature/i);
    assert.equal(await page.locator('#celsius').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator('#output').isVisible(), false);
  });

  await test('valid input after error clears error and restores output', async () => {
    await submitValue('0');
    assert.equal(await page.locator('#error').isVisible(), false);
    assert.equal(await page.locator('#celsius').getAttribute('aria-invalid'), 'false');
    assert.equal(await page.locator('#output').textContent(), 'Fahrenheit: 32 °F');
  });

  await test('no console or page errors', async () => {
    assert.deepEqual(problems, []);
  });
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
if (failed > 0) process.exit(1);
