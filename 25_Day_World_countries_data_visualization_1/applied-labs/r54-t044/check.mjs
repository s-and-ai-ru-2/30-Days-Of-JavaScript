// R54-T044 check — run with: node 25_Day_World_countries_data_visualization_1/applied-labs/r54-t044/check.mjs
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

async function runIsolatedSession(browser, problems) {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  await page.goto(url);

  const snapshot = async () => ({
    count: await page.locator('#match-count').textContent(),
    items: await page.locator('#country-list li').allTextContents(),
  });

  const initial = await snapshot();
  await page.fill('#country-query', 'ia');
  const queryIa = await snapshot();
  await page.fill('#country-query', 'IA');
  const queryUpper = await snapshot();
  await page.fill('#country-query', '');
  const cleared = await snapshot();

  await context.close();
  return { initial, queryIa, queryUpper, cleared };
}

const browser = await chromium.launch();
try {
  const problems = [];
  let run1;
  let run2;

  await test('empty query returns all three fixture countries', async () => {
    run1 = await runIsolatedSession(browser, problems);
    assert.equal(run1.initial.count, 'Matching countries: 3');
    assert.deepEqual(run1.initial.items, ['India', 'Iceland', 'Japan']);
    assert.deepEqual(run1.cleared, run1.initial);
  });

  await test('query "ia" (and "IA") returns India only with count 1', async () => {
    assert.equal(run1.queryIa.count, 'Matching countries: 1');
    assert.deepEqual(run1.queryIa.items, ['India']);
    assert.deepEqual(run1.queryUpper, run1.queryIa);
  });

  await test('two isolated runs agree completely', async () => {
    run2 = await runIsolatedSession(browser, problems);
    assert.deepEqual(run2, run1);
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
