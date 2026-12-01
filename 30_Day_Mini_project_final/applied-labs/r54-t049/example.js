// Applied lab R54-T049 (Day 30: Mini Project Final)
// Added activity; not one of the original numbered exercises.
//
// Contract:
//   - Small task board with add, complete, and filter actions (all / active / completed)
//     and versioned localStorage persistence (version: 1).
//   - Add two tasks, complete one, reload, and filter Completed: exactly that task appears.
//   - Corrupt storage (invalid JSON, wrong version, or invalid task shape) is handled safely.
//   - Contribution focus: temporary one-line mutant on the decisive completed-filter condition
//     caught by a focused regression check.

export const STORAGE_KEY = 'r54_t049_task_board'
export const STORAGE_VERSION = 1

export function filterTasks(tasks, filter) {
  if (filter === 'completed') {
    // Decisive condition: only tasks with completed === true belong in the Completed view.
    return tasks.filter((task) => task.completed === true)
  }
  if (filter === 'active') {
    return tasks.filter((task) => task.completed === false)
  }
  return tasks
}

export function isValidTaskShape(task) {
  return (
    task !== null &&
    typeof task === 'object' &&
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    task.title.trim().length > 0 &&
    typeof task.completed === 'boolean'
  )
}

export function loadTasksFromStorage(storage = window.localStorage) {
  const raw = storage.getItem(STORAGE_KEY)
  if (raw === null) {
    return { tasks: [], notice: '' }
  }

  try {
    const parsed = JSON.parse(raw)
    if (
      parsed === null ||
      typeof parsed !== 'object' ||
      parsed.version !== STORAGE_VERSION ||
      !Array.isArray(parsed.tasks) ||
      !parsed.tasks.every(isValidTaskShape)
    ) {
      storage.removeItem(STORAGE_KEY)
      return {
        tasks: [],
        notice: 'Corrupt or incompatible stored board detected; reset to an empty task board.'
      }
    }
    return { tasks: parsed.tasks, notice: '' }
  } catch {
    storage.removeItem(STORAGE_KEY)
    return {
      tasks: [],
      notice: 'Corrupt JSON in localStorage detected; reset to an empty task board.'
    }
  }
}

export function saveTasksToStorage(tasks, storage = window.localStorage) {
  const payload = {
    version: STORAGE_VERSION,
    tasks
  }
  storage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

export function mountTaskBoardApp(root, storage = window.localStorage) {
  const form = root.querySelector('#add-form')
  const input = root.querySelector('#task-input')
  const filterGroup = root.querySelector('#filter-controls')
  const listEl = root.querySelector('#task-list')
  const noticeEl = root.querySelector('#storage-notice')
  const countEl = root.querySelector('#task-count')

  const initial = loadTasksFromStorage(storage)
  let tasks = initial.tasks
  let currentFilter = 'all'
  let notice = initial.notice

  function render() {
    const visibleTasks = filterTasks(tasks, currentFilter)
    listEl.innerHTML = ''
    noticeEl.textContent = notice
    noticeEl.hidden = notice === ''
    countEl.textContent = `Showing ${visibleTasks.length} of ${tasks.length} tasks (filter: ${currentFilter})`

    for (const button of filterGroup.querySelectorAll('button[data-filter]')) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === currentFilter))
    }

    if (visibleTasks.length === 0) {
      const emptyLi = document.createElement('li')
      emptyLi.className = 'empty-state'
      emptyLi.textContent = 'No tasks in this view'
      listEl.appendChild(emptyLi)
      return
    }

    for (const task of visibleTasks) {
      const li = document.createElement('li')
      li.className = 'task-item'
      li.dataset.id = task.id
      li.dataset.completed = String(task.completed)

      const checkbox = document.createElement('input')
      checkbox.type = 'checkbox'
      checkbox.checked = task.completed
      checkbox.dataset.action = 'toggle'
      checkbox.setAttribute('aria-label', `Complete ${task.title}`)

      const titleSpan = document.createElement('span')
      titleSpan.className = 'task-title'
      titleSpan.textContent = task.title
      if (task.completed) {
        titleSpan.style.textDecoration = 'line-through'
      }

      li.append(checkbox, titleSpan)
      listEl.appendChild(li)
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const title = input.value.trim()
    if (!title) return
    tasks = [...tasks, { id: `task-${tasks.length + 1}-${Date.now()}`, title, completed: false }]
    notice = ''
    saveTasksToStorage(tasks, storage)
    input.value = ''
    render()
  })

  listEl.addEventListener('change', (event) => {
    const checkbox = event.target.closest('input[data-action="toggle"]')
    if (!checkbox) return
    const li = checkbox.closest('li.task-item')
    if (!li) return
    const targetId = li.dataset.id
    tasks = tasks.map((task) =>
      task.id === targetId ? { ...task, completed: checkbox.checked } : task
    )
    saveTasksToStorage(tasks, storage)
    render()
  })

  filterGroup.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]')
    if (!button) return
    currentFilter = button.dataset.filter
    render()
  })

  render()
  return { render }
}

if (typeof document !== 'undefined') {
  const appRoot = document.querySelector('#app')
  if (appRoot) {
    mountTaskBoardApp(appRoot)
  }
}
