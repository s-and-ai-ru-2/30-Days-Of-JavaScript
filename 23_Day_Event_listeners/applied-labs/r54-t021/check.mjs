import assert from 'node:assert/strict'
import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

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

    await page.goto(url, { waitUntil: 'networkidle' })

    const readCount = async () => page.locator('#count-value').textContent()

    assert.equal(await readCount(), '0', 'Initial count should be 0')

    // 1. Single mouse click increments once
    await page.locator('#increment-btn').click()
    assert.equal(await readCount(), '1', 'Single click should increment count to 1')

    // 2. Keyboard activation (Enter) increments once
    await page.locator('#increment-btn').focus()
    await page.keyboard.press('Enter')
    assert.equal(await readCount(), '2', 'Enter key activation should increment count to 2')

    // 3. Remounting does not duplicate handlers
    await page.evaluate(() => {
      window.eventLifecycleLab.mount()
      window.eventLifecycleLab.mount()
    })
    await page.locator('#increment-btn').click()
    assert.equal(await readCount(), '3', 'Click after remount should increment by 1 (to 3), not duplicate')

    await page.locator('#increment-btn').focus()
    await page.keyboard.press('Space')
    assert.equal(await readCount(), '4', 'Space key activation after remount should increment by 1 (to 4)')

    // 4. Cleanup prevents further updates
    await page.evaluate(() => {
      window.eventLifecycleLab.cleanup()
    })
    await page.locator('#increment-btn').click()
    await page.locator('#increment-btn').focus()
    await page.keyboard.press('Enter')
    assert.equal(await readCount(), '4', 'Click and keyboard press after cleanup must not update count')

    assert.deepEqual(errors, [], `Unexpected console/page errors: ${errors.join('; ')}`)

    console.log(JSON.stringify({
      task: 'R54-T021',
      status: 'PASS',
      checks: [
        { name: 'initial_count', expected: '0', actual: '0' },
        { name: 'single_click', expected: '1', actual: '1' },
        { name: 'keyboard_enter', expected: '2', actual: '2' },
        { name: 'click_after_remount', expected: '3', actual: '3' },
        { name: 'keyboard_space_after_remount', expected: '4', actual: '4' },
        { name: 'no_update_after_cleanup', expected: '4', actual: '4' },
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
