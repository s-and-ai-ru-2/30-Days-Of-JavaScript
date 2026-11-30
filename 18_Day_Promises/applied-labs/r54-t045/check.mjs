// R54-T045 check — run with: node 18_Day_Promises/applied-labs/r54-t045/check.mjs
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

  await test('delayed success reaches ready with data', async () => {
    await page.evaluate(() => {
      let unstableCount = 0;
      window.__recoveryLab.setLoader((key) =>
        new Promise((resolve, reject) => {
          setTimeout(() => {
            if (key === 'bad') return reject(new Error('Invalid key: bad'));
            if (key === 'unstable' && unstableCount++ === 0) {
              return reject(new Error('Transient failure'));
            }
            return resolve([`${key}:ok`]);
          }, 50);
        })
      );
    });

    await page.fill('#resource', 'countries');
    await page.click('#load-btn');
    assert.equal(await page.locator('#status').getAttribute('data-state'), 'pending');
    await page.waitForSelector('#status[data-state="ready"]');
    assert.deepEqual(await page.locator('#results li').allTextContents(), ['countries:ok']);
  });

  await test('rejection reaches error, then next valid input recovers without restart', async () => {
    await page.fill('#resource', 'bad');
    await page.click('#load-btn');
    await page.waitForSelector('#status[data-state="error"]');
    assert.match(await page.locator('[role="alert"]').textContent(), /Invalid key: bad/);
    assert.equal(await page.locator('#results li').count(), 0);

    // Recover by submitting next valid input in the same session (no reload)
    await page.fill('#resource', 'cats');
    await page.click('#load-btn');
    await page.waitForSelector('#status[data-state="ready"]');
    assert.equal(await page.locator('[role="alert"]').isVisible(), false);
    assert.deepEqual(await page.locator('#results li').allTextContents(), ['cats:ok']);
  });

  await test('retry recovers after transient rejection without live network', async () => {
    await page.fill('#resource', 'unstable');
    await page.click('#load-btn');
    await page.waitForSelector('#status[data-state="error"]');
    assert.equal(await page.locator('#retry-btn').isVisible(), true);

    await page.click('#retry-btn');
    await page.waitForSelector('#status[data-state="ready"]');
    assert.equal(await page.locator('#retry-btn').isVisible(), false);
    assert.deepEqual(await page.locator('#results li').allTextContents(), ['unstable:ok']);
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
