// R54-T042 check — run with: node 18_Day_Promises/applied-labs/r54-t042/check.mjs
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

  await test('blank input boundary rejects immediately without pending state', async () => {
    await page.fill('#query', '   ');
    await page.click('#load-btn');
    assert.equal(await page.locator('#status').getAttribute('data-state'), 'error');
    assert.equal(await page.locator('#query').getAttribute('aria-invalid'), 'true');
    assert.match(await page.locator('[role="alert"]').textContent(), /non-empty/i);
    assert.equal(await page.locator('#retry-btn').isVisible(), false);
  });

  await test('delayed success transitions pending -> ready with data', async () => {
    await page.evaluate(() => {
      window.__calls = 0;
      window.__promiseLab.setLoader((key) => {
        window.__calls += 1;
        return new Promise((resolve) => setTimeout(() => resolve([`${key}-A`, `${key}-B`]), 60));
      });
    });
    await page.fill('#query', 'planets');
    await page.click('#load-btn');
    assert.equal(await page.locator('#status').getAttribute('data-state'), 'pending');
    await page.waitForSelector('#status[data-state="ready"]');
    const items = await page.locator('#results li').allTextContents();
    assert.deepEqual(items, ['planets-A', 'planets-B']);
  });

  await test('empty array boundary transitions to ready with empty message', async () => {
    await page.evaluate(() => {
      window.__promiseLab.setLoader(() => Promise.resolve([]));
    });
    await page.fill('#query', 'empty-set');
    await page.click('#load-btn');
    await page.waitForSelector('#status[data-state="ready"]');
    assert.equal(await page.locator('#results li').count(), 0);
    assert.equal(await page.locator('#empty').isVisible(), true);
  });

  await test('rejection reaches error state and retry recovers without live network', async () => {
    await page.evaluate(() => {
      let attempt = 0;
      window.__promiseLab.setLoader((key) => {
        attempt += 1;
        if (attempt === 1) return Promise.reject(new Error('Offline fixture error'));
        return Promise.resolve([`${key}-recovered`]);
      });
    });
    await page.fill('#query', 'mars');
    await page.click('#load-btn');
    await page.waitForSelector('#status[data-state="error"]');
    assert.match(await page.locator('[role="alert"]').textContent(), /Offline fixture error/);
    assert.equal(await page.locator('#retry-btn').isVisible(), true);

    await page.click('#retry-btn');
    await page.waitForSelector('#status[data-state="ready"]');
    const items = await page.locator('#results li').allTextContents();
    assert.deepEqual(items, ['mars-recovered']);
    assert.equal(await page.locator('#retry-btn').isVisible(), false);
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
