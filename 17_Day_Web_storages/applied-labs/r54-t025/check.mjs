import assert from 'node:assert/strict'
import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { STORAGE_KEY } from './example.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8'
}

function startStaticServer(rootDir) {
  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = req.url === '/' ? '/index.html' : req.url.split('?')[0]
      const filePath = path.join(rootDir, reqPath)
      if (!filePath.startsWith(rootDir)) {
        res.writeHead(403)
        res.end('Forbidden')
        return
      }
      const ext = path.extname(filePath)
      const data = await fs.readFile(filePath)
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' })
      res.end(data)
    } catch {
      res.writeHead(404)
      res.end('Not found')
    }
  })

  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      resolve({ server, url: `http://127.0.0.1:${addr.port}` })
    })
  })
}

async function run() {
  const { server, url } = await startStaticServer(__dirname)
  const browser = await chromium.launch({ headless: true })
  const errors = []

  try {
    const page = await browser.newPage()
    page.on('pageerror', err => errors.push(`pageerror: ${err.message}`))
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`)
      }
    })

    const readTheme = async () => page.locator('#theme-value').textContent()

    // 1. Missing storage falls back to default 'light'
    await page.goto(url, { waitUntil: 'networkidle' })
    assert.equal(await readTheme(), 'light', 'Missing storage should default to light theme')

    // 2. Saving a valid theme persists and reloads across refresh
    await page.locator('#set-dark-btn').click()
    assert.equal(await readTheme(), 'dark')

    const rawStored = await page.evaluate(key => window.localStorage.getItem(key), STORAGE_KEY)
    assert.deepEqual(JSON.parse(rawStored), { version: 1, theme: 'dark' })

    await page.reload({ waitUntil: 'networkidle' })
    assert.equal(await readTheme(), 'dark', 'Valid stored theme should reload after refresh')

    // 3. Malformed JSON falls back to defaults without errors
    await page.evaluate(key => {
      window.localStorage.setItem(key, '{malformed-json')
    }, STORAGE_KEY)
    await page.reload({ waitUntil: 'networkidle' })
    assert.equal(await readTheme(), 'light', 'Malformed JSON should fall back to default light theme')

    // 4. Unknown version falls back to defaults without errors
    await page.evaluate(key => {
      window.localStorage.setItem(key, JSON.stringify({ version: 99, theme: 'dark' }))
    }, STORAGE_KEY)
    await page.reload({ waitUntil: 'networkidle' })
    assert.equal(await readTheme(), 'light', 'Unknown version should fall back to default light theme')

    assert.deepEqual(errors, [], `Unexpected console/page errors: ${errors.join('; ')}`)

    console.log(JSON.stringify({
      task: 'R54-T025',
      status: 'PASS',
      checks: [
        { name: 'missing_storage_default', expected: 'light', actual: 'light' },
        { name: 'valid_theme_reload', expected: 'dark', actual: 'dark' },
        { name: 'malformed_json_fallback', expected: 'light', actual: 'light' },
        { name: 'unknown_version_fallback', expected: 'light', actual: 'light' },
        { name: 'no_console_or_page_errors', expected: 0, actual: errors.length }
      ]
    }, null, 2))
  } finally {
    await browser.close()
    await new Promise(resolve => server.close(resolve))
  }
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
