// R54-T047 check — run with:
//   node 25_Day_World_countries_data_visualization_1/applied-labs/r54-t047/check.mjs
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

  await check('empty query returns all three fixture countries', async () => {
    await expect(page.locator('#match-count')).toHaveText('3 of 3 countries')
    const items = await page.locator('#country-list .country-item').evaluateAll((els) =>
      els.map((el) => el.dataset.country)
    )
    expect(items).toEqual(['India', 'Iceland', 'Japan'])
    await expect(page.locator('#trace-panel')).toContainText('Output (3 of 3): [India, Iceland, Japan]')
  })

  await check('query "ia" filters to India only and updates trace', async () => {
    await page.fill('#query', 'ia')
    await expect(page.locator('#match-count')).toHaveText('1 of 3 countries')
    const items = await page.locator('#country-list .country-item').evaluateAll((els) =>
      els.map((el) => el.dataset.country)
    )
    expect(items).toEqual(['India'])
    await expect(page.locator('#trace-panel')).toContainText('Intermediate normalizedQuery: "ia"')
    await expect(page.locator('#trace-panel')).toContainText('india includes "ia" => true')
    await expect(page.locator('#trace-panel')).toContainText('iceland includes "ia" => false')
    await expect(page.locator('#trace-panel')).toContainText('Output (1 of 3): [India]')
  })

  await check('case-insensitive query "IA" returns India only', async () => {
    await page.fill('#query', 'IA')
    await expect(page.locator('#match-count')).toHaveText('1 of 3 countries')
    const items = await page.locator('#country-list .country-item').evaluateAll((els) =>
      els.map((el) => el.dataset.country)
    )
    expect(items).toEqual(['India'])
  })

  await check('unmatched query shows 0 of 3 and empty state', async () => {
    await page.fill('#query', 'xyz')
    await expect(page.locator('#match-count')).toHaveText('0 of 3 countries')
    await expect(page.locator('#country-list .empty-state')).toHaveText('No matching countries')
  })

  await check('clearing query restores all three countries', async () => {
    await page.click('#clear-btn')
    await expect(page.locator('#match-count')).toHaveText('3 of 3 countries')
    const items = await page.locator('#country-list .country-item').evaluateAll((els) =>
      els.map((el) => el.dataset.country)
    )
    expect(items).toEqual(['India', 'Iceland', 'Japan'])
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
