// R54-T049 check — run with:
//   node 30_Day_Mini_project_final/applied-labs/r54-t049/check.mjs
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

  await check('add two tasks, complete one, reload, and filter completed shows exactly that task', async () => {
    await page.fill('#task-input', 'Write regression test')
    await page.click('#add-btn')
    await page.fill('#task-input', 'Document localStorage schema')
    await page.click('#add-btn')

    await expect(page.locator('#task-list .task-item')).toHaveCount(2)

    // Complete only the first task
    await page.locator('#task-list .task-item').first().locator('input[type="checkbox"]').check()

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('r54_t049_task_board')))
    expect(saved.version).toBe(1)
    expect(saved.tasks).toHaveLength(2)

    // Reload in the same browser context to verify versioned storage restoration
    await page.reload()
    await expect(page.locator('#task-list .task-item')).toHaveCount(2)

    // Focused regression check on the decisive completed filter condition:
    // A one-line mutant returning active tasks or all tasks will fail these assertions.
    await page.click('#filter-completed')
    const completedTitles = await page
      .locator('#task-list .task-item .task-title')
      .allTextContents()
    expect(completedTitles).toEqual(['Write regression test'])
    await expect(page.locator('#task-count')).toContainText('Showing 1 of 2 tasks (filter: completed)')
  })

  await check('active filter excludes completed task and shows remaining incomplete task', async () => {
    await page.click('#filter-active')
    const activeTitles = await page
      .locator('#task-list .task-item .task-title')
      .allTextContents()
    expect(activeTitles).toEqual(['Document localStorage schema'])
  })

  await check('corrupt JSON in localStorage resets safely with notice and continues working', async () => {
    await page.evaluate(() => {
      localStorage.setItem('r54_t049_task_board', '{not valid json')
    })
    await page.reload()

    await expect(page.locator('#storage-notice')).toBeVisible()
    await expect(page.locator('#storage-notice')).toContainText('Corrupt JSON')
    await expect(page.locator('#task-list .empty-state')).toHaveText('No tasks in this view')

    await page.fill('#task-input', 'Recovered task')
    await page.click('#add-btn')
    const titles = await page.locator('#task-list .task-item .task-title').allTextContents()
    expect(titles).toEqual(['Recovered task'])
  })

  await check('unsupported storage schema version resets safely with notice', async () => {
    await page.evaluate(() => {
      localStorage.setItem(
        'r54_t049_task_board',
        JSON.stringify({ version: 99, tasks: [{ id: 'x', title: 'Stale', completed: false }] })
      )
    })
    await page.reload()

    await expect(page.locator('#storage-notice')).toBeVisible()
    await expect(page.locator('#storage-notice')).toContainText('Corrupt or incompatible')
    await expect(page.locator('#task-list .empty-state')).toHaveText('No tasks in this view')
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
