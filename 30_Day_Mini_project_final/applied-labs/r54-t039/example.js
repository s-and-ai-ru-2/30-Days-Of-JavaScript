// Applied lab R54-T039 (Day 30: final mini project) — capstone state restoration.
// Added activity; not one of the original numbered exercises.
//
// A small task board: add, complete and filter tasks. State is saved to
// localStorage under a versioned key, restored on reload, and corrupt or
// unknown-version data is discarded safely instead of crashing the page.

const STORAGE_KEY = 'taskboard'
const STORAGE_VERSION = 1

// Counters so the check can report work done per interaction (no timing).
const stats = { renders: 0, listeners: 0, storageWrites: 0 }
window.__taskboardStats = stats

const listEl = document.querySelector('#task-list')
const formEl = document.querySelector('#add-form')
const inputEl = document.querySelector('#new-task')
const filtersEl = document.querySelector('.filters')
const noticeEl = document.querySelector('#notice')

let state = { tasks: [], filter: 'all', nextId: 1 }

// ---- storage ---------------------------------------------------------------

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return
  try {
    const data = JSON.parse(raw)
    const valid =
      data &&
      data.version === STORAGE_VERSION &&
      Array.isArray(data.tasks) &&
      data.tasks.every(t => Number.isInteger(t.id) && typeof t.title === 'string' && typeof t.done === 'boolean')
    if (!valid) throw new Error('unexpected shape or version')
    state.tasks = data.tasks
    state.filter = ['all', 'active', 'completed'].includes(data.filter) ? data.filter : 'all'
    state.nextId = Math.max(0, ...data.tasks.map(t => t.id)) + 1
  } catch (err) {
    localStorage.removeItem(STORAGE_KEY)
    noticeEl.textContent = 'Saved tasks could not be read, so the board was reset.'
    console.warn(`taskboard: discarded saved state (${err.message})`)
  }
}

function saveState() {
  const data = { version: STORAGE_VERSION, tasks: state.tasks, filter: state.filter }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  stats.storageWrites++
}

// ---- rendering ---------------------------------------------------------------

function visibleTasks() {
  if (state.filter === 'active') return state.tasks.filter(t => !t.done)
  if (state.filter === 'completed') return state.tasks.filter(t => t.done)
  return state.tasks
}

function render() {
  stats.renders++
  listEl.replaceChildren(
    ...visibleTasks().map(task => {
      const li = document.createElement('li')
      li.dataset.id = task.id
      li.className = task.done ? 'done' : ''
      const box = document.createElement('input')
      box.type = 'checkbox'
      box.checked = task.done
      box.setAttribute('aria-label', `Complete ${task.title}`)
      const span = document.createElement('span')
      span.textContent = task.title
      li.append(box, span)
      return li
    })
  )
  for (const btn of filtersEl.querySelectorAll('button')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.filter === state.filter))
  }
}

// ---- actions -------------------------------------------------------------------

function addTask(title) {
  state.tasks.push({ id: state.nextId++, title, done: false })
  saveState()
  render()
}

function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id)
  if (!task) return
  task.done = !task.done
  saveState()
  render()
}

function setFilter(filter) {
  state.filter = filter
  saveState()
  render()
}

// ---- events: a fixed number of delegated listeners, however many tasks ----------

function listen(el, type, handler) {
  el.addEventListener(type, handler)
  stats.listeners++
}

listen(formEl, 'submit', event => {
  event.preventDefault()
  const title = inputEl.value.trim()
  if (title === '') return
  addTask(title)
  inputEl.value = ''
})

listen(listEl, 'change', event => {
  const li = event.target.closest('li')
  if (li) toggleTask(Number(li.dataset.id))
})

listen(filtersEl, 'click', event => {
  const btn = event.target.closest('button[data-filter]')
  if (btn) setFilter(btn.dataset.filter)
})

loadState()
render()
