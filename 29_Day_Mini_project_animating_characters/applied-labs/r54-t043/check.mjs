// R54-T043 check — run with: node 29_Day_Mini_project_animating_characters/applied-labs/r54-t043/check.mjs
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

  const getOrders = () => page.$$eval('#list li', (lis) => lis.map((li) => Number(li.dataset.order)));
  const getTexts = () => page.locator('#list li').allTextContents();

  await test('initial render sorts numerically (2 before 10)', async () => {
    assert.deepEqual(await getOrders(), [1, 2, 3, 10, 20]);
    assert.equal(await page.locator('#count').textContent(), 'Showing 5 of 5 items');
  });

  await test('case-insensitive query "ALPHA" preserves numeric order (2 before 10)', async () => {
    await page.fill('#search', 'ALPHA');
    assert.deepEqual(await getOrders(), [2, 10, 20]);
    assert.deepEqual(await getTexts(), [
      'Alpha Pulse (#2)',
      'Alpha Glow (#10)',
      'Alpha Wave (#20)',
    ]);
  });

  await test('invariant holds across sort toggle, query change, and reset', async () => {
    await page.selectOption('#sort-dir', 'desc');
    assert.deepEqual(await getOrders(), [20, 10, 2]);

    await page.fill('#search', 'beta');
    assert.deepEqual(await getOrders(), [1]);

    await page.fill('#search', '');
    await page.selectOption('#sort-dir', 'asc');
    assert.deepEqual(await getOrders(), [1, 2, 3, 10, 20]);
    assert.equal(await page.locator('#count').textContent(), 'Showing 5 of 5 items');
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
