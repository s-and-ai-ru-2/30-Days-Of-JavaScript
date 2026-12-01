// R54-T048 check — run with:
//   node 26_Day_World_countries_data_visualization_2/applied-labs/r54-t048/check.mjs
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, expect } from '@playwright/test'

const root = dirname(fileURLToPath(import.meta.url))
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8'
}

const server = http.createServer(async (req, res) => {
  const reqPath = (req.url || '/').split('?')[0]
  const filePath = reqPath === '/' ? '/index.html' : reqPath
  try {
    const content = await readFile(join(root, filePath))
    res.writeHead(200, { 'content-type': MIME_TYPES[extname(filePath)] ?? 'text/plain' })
    res.end(content)
  } catch {
    res.writeHead(404).end('Not Found')
  }
})

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const { port } = server.address()
const url = `http://127.0.0.1:${port}/`

let passed = 0
let failed = 0

async function check(name, fn) {
  try {
    await fn()
    passed += 1
    console.log(`PASS: ${name}`)
  } catch (err) {
    failed += 1
    console.error(`FAIL: ${name}\n  ${err.message}`)
  }
}

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })
  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message}`)
  })

  await page.goto(url)

  await check('A=3, B=1, C=2 renders relative bar sizes and matching accessible table', async () => {
    await expect(page.locator('#chart .bar-row')).toHaveCount(3)
    await expect(page.locator('#freq-table tbody tr')).toHaveCount(3)

    const bars = await page.locator('#chart .bar-fill').evaluateAll((els) =>
      els.map((el) => ({
        label: el.dataset.label,
        count: Number(el.dataset.count),
        widthPercent: Number(el.dataset.widthPercent),
        pixelWidth: el.getBoundingClientRect().width
      }))
    )

    expect(bars.map((b) => [b.label, b.count])).toEqual([
      ['A', 3],
      ['B', 1],
      ['C', 2]
    ])
    expect(bars[0].widthPercent).toBe(100)
    expect(bars[1].widthPercent).toBeCloseTo(33.33, 1)
    expect(bars[2].widthPercent).toBeCloseTo(66.67, 1)

    // Verify rendered pixel widths preserve exact 3 : 1 : 2 ordering and proportions
    expect(bars[0].pixelWidth).toBeGreaterThan(bars[2].pixelWidth)
    expect(bars[2].pixelWidth).toBeGreaterThan(bars[1].pixelWidth)
    expect(bars[1].pixelWidth / bars[0].pixelWidth).toBeCloseTo(1 / 3, 1)
    expect(bars[2].pixelWidth / bars[0].pixelWidth).toBeCloseTo(2 / 3, 1)

    const tableRows = await page.locator('#freq-table tbody tr').evaluateAll((rows) =>
      rows.map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => td.textContent))
    )
    expect(tableRows).toEqual([
      ['A', '3', '100%'],
      ['B', '1', '33.33%'],
      ['C', '2', '66.67%']
    ])
  })

  await check('three bounded input sizes (3, 6, 12) render accurately and report operation counts', async () => {
    const initialMetrics = await page.evaluate(() => window.__chartLab.getMetrics())
    expect(initialMetrics.renderCount).toBe(1)
    expect(initialMetrics.barOpsCount).toBe(3)
    expect(initialMetrics.tableRowOpsCount).toBe(3)
    expect(initialMetrics.listenerCount).toBe(1)

    await page.click('#scale-medium')
    await expect(page.locator('#chart .bar-row')).toHaveCount(6)
    await expect(page.locator('#freq-table tbody tr')).toHaveCount(6)
    const mediumMetrics = await page.evaluate(() => window.__chartLab.getMetrics())
    expect(mediumMetrics.renderCount).toBe(2)
    expect(mediumMetrics.barOpsCount).toBe(9)
    expect(mediumMetrics.tableRowOpsCount).toBe(9)
    expect(mediumMetrics.listenerCount).toBe(1)

    await page.click('#scale-large')
    await expect(page.locator('#chart .bar-row')).toHaveCount(12)
    await expect(page.locator('#freq-table tbody tr')).toHaveCount(12)
    const largeMetrics = await page.evaluate(() => window.__chartLab.getMetrics())
    expect(largeMetrics.renderCount).toBe(3)
    expect(largeMetrics.barOpsCount).toBe(21)
    expect(largeMetrics.tableRowOpsCount).toBe(21)
    expect(largeMetrics.listenerCount).toBe(1)

    console.log(
      `  Scale metrics (no speed threshold): size3=(renders=1, ops=3), ` +
        `size6=(renders=2, totalBarOps=${mediumMetrics.barOpsCount}), ` +
        `size12=(renders=3, totalBarOps=${largeMetrics.barOpsCount}), ` +
        `listeners=${largeMetrics.listenerCount}`
    )
  })

  await check('repeated interactions keep listener count constant and restore A=3,B=1,C=2', async () => {
    await page.click('#scale-small')
    await page.click('#scale-medium')
    await page.click('#scale-small')

    const metrics = await page.evaluate(() => window.__chartLab.getMetrics())
    expect(metrics.renderCount).toBe(6)
    expect(metrics.listenerCount).toBe(1)
    await expect(page.locator('#chart .bar-row')).toHaveCount(3)
    await expect(page.locator('#metrics')).toContainText('listeners=1')
  })

  await check('zero console or page errors during session', async () => {
    expect(errors).toEqual([])
  })

  console.log(`\nSummary: ${passed} passed, ${failed} failed`)
  if (failed > 0) {
    process.exitCode = 1
  }
} finally {
  await browser.close()
  await new Promise((resolve) => server.close(resolve))
}
