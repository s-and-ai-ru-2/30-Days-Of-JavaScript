// Check for applied lab R54-T039.
// Run from the repository root: node 30_Day_Mini_project_final/applied-labs/r54-t039/check.mjs
//
// - Serves this folder on localhost (no live APIs) and launches Chromium.
// - Exercises the contract with Playwright assertions.
// - Fails on any console error or uncaught page error.
// - Reports operation counts for three bounded input sizes (no speed threshold).
// - Always closes the browser and server; exits non-zero on any failure.

import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, expect } from '@playwright/test'

const ROOT = fileURLToPath(new URL('.', import.meta.url))
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const SIZES = [1, 10, 50]

function startServer() {
  const server = createServer(async (req, res) => {
    const path = normalize(new URL(req.url, 'http://x').pathname).replace(/^(\.\.[/\\])+/, '')
    const file = join(ROOT, path === '/' ? 'index.html' : path)
    if (!file.startsWith(ROOT) || !TYPES[extname(file)]) {
      res.writeHead(404).end()
      return
    }
    try {
      const body = await readFile(file)
      res.writeHead(200, { 'content-type': TYPES[extname(file)] }).end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)))
}

// Opens a fresh page (own storage) and records console/page errors.
async function openBoard(browser, url) {
  const context = await browser.newContext()
  const page = await context.newPage()
  const errors = []
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })
  page.on('pageerror', err => errors.push(`pageerror: ${err.message}`))
  await page.goto(url)
  return { context, page, errors }
}

async function addTask(page, title) {
  await page.getByLabel('New task').fill(title)
  await page.getByRole('button', { name: 'Add' }).click()
}

const items = page => page.getByRole('list', { name: 'Tasks' }).getByRole('listitem')
const stats = page => page.evaluate(() => ({ ...window.__taskboardStats }))

async function checkContract(browser, url) {
  const { context, page, errors } = await openBoard(browser, url)
  await addTask(page, 'Write README')
  await addTask(page, 'Run check')
  await expect(items(page)).toHaveText(['Write README', 'Run check'])

  await page.getByLabel('Complete Write README').check()
  await page.reload()

  await page.getByRole('button', { name: 'Completed' }).click()
  await expect(items(page)).toHaveCount(1)
  await expect(items(page)).toHaveText(['Write README'])
  await expect(page.getByLabel('Complete Write README')).toBeChecked()

  await page.getByRole('button', { name: 'Active' }).click()
  await expect(items(page)).toHaveText(['Run check'])
  expect(errors).toEqual([])
  await context.close()
  return 'add two, complete one, reload, filter completed -> only "Write README"'
}

async function checkCorruptStorage(browser, url) {
  const results = []
  const corrupt = {
    'invalid JSON': '{not json',
    'unknown version': JSON.stringify({ version: 99, tasks: [] }),
    'bad task shape': JSON.stringify({ version: 1, tasks: [{ id: 'x' }] })
  }
  for (const [label, raw] of Object.entries(corrupt)) {
    const { context, page, errors } = await openBoard(browser, url)
    await page.evaluate(value => localStorage.setItem('taskboard', value), raw)
    await page.reload()
    await expect(page.getByRole('status')).toHaveText(/could not be read/)
    await expect(items(page)).toHaveCount(0)
    // the board still works after recovering
    await addTask(page, 'After reset')
    await expect(items(page)).toHaveText(['After reset'])
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('taskboard')))
    expect(saved.version).toBe(1)
    expect(errors).toEqual([])
    await context.close()
    results.push(`${label}: reset with notice, board usable, saved as version 1`)
  }
  return results
}

async function checkSize(browser, url, n) {
  const { context, page, errors } = await openBoard(browser, url)
  const base = await stats(page)
  for (let i = 1; i <= n; i++) await addTask(page, `Task ${i}`)
  // complete every even-numbered task
  for (let i = 2; i <= n; i += 2) await page.getByLabel(`Complete Task ${i}`, { exact: true }).check()
  const completed = Math.floor(n / 2)
  const after = await stats(page)

  await page.reload()
  await page.getByRole('button', { name: 'Completed' }).click()
  await expect(items(page)).toHaveCount(completed)
  await page.getByRole('button', { name: 'All' }).click()
  await expect(items(page)).toHaveCount(n)

  const interactions = n + completed
  const row = {
    tasks: n,
    completed,
    interactions,
    renders: after.renders - base.renders,
    storageWrites: after.storageWrites - base.storageWrites,
    listeners: after.listeners
  }
  // correctness of the counts: one render and one write per interaction,
  // and a fixed number of delegated listeners regardless of task count
  expect(row.renders).toBe(interactions)
  expect(row.storageWrites).toBe(interactions)
  expect(row.listeners).toBe(3)
  expect(errors).toEqual([])
  await context.close()
  return row
}

let server
let browser
try {
  server = await startServer()
  const url = `http://127.0.0.1:${server.address().port}/`
  browser = await chromium.launch()

  console.log(`PASS contract: ${await checkContract(browser, url)}`)
  for (const line of await checkCorruptStorage(browser, url)) console.log(`PASS corrupt storage: ${line}`)

  const rows = []
  for (const n of SIZES) rows.push(await checkSize(browser, url, n))
  console.log('PASS input sizes (operation counts, no timing):')
  console.table(rows)
  console.log('All checks passed.')
} catch (err) {
  console.error(`FAIL: ${err.message}`)
  process.exitCode = 1
} finally {
  if (browser) await browser.close()
  if (server) await new Promise(resolve => server.close(resolve))
}
