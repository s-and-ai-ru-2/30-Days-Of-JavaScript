/**
 * Mounts a single click listener onto the given button element and updates the
 * count display on each activation. Calling mount again on an already-mounted
 * controller cleans up the previous listener first so handlers never stack.
 */
export function createEventCounter({ button, countDisplay }) {
  let count = 0
  let activeCleanup = null

  function render() {
    countDisplay.textContent = String(count)
  }

  function handleActivate() {
    count += 1
    render()
  }

  function cleanup() {
    if (activeCleanup) {
      activeCleanup()
      activeCleanup = null
    }
  }

  function mount() {
    cleanup()
    button.addEventListener('click', handleActivate)
    activeCleanup = () => {
      button.removeEventListener('click', handleActivate)
    }
    render()
    return cleanup
  }

  return {
    mount,
    cleanup,
    getCount: () => count
  }
}

if (typeof document !== 'undefined') {
  const button = document.querySelector('#increment-btn')
  const countDisplay = document.querySelector('#count-value')
  if (button && countDisplay) {
    const controller = createEventCounter({ button, countDisplay })
    controller.mount()
    window.eventLifecycleLab = controller
  }
}
