// Share a frame budget. After a user indicates a destination, finish its
// layers before speculative backgrounds. A task returns true when done.
const pending = new Set<() => boolean>()
const requested = new Set<() => boolean>()
let scheduled = false

function schedule() {
  if (scheduled || !(pending.size || requested.size)) return
  scheduled = true
  if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 160 })
  else requestAnimationFrame(() => setTimeout(run, 0))
}

function run(deadline?: IdleDeadline) {
  scheduled = false
  // Spend at most half a 60Hz frame on a requested scene, and only if
  // the browser actually offers it. Background work keeps the smaller slice.
  const budget = Math.min(requested.size ? 8 : 4, deadline?.timeRemaining() ?? 4)
  const end = performance.now() + budget
  if (budget > 1 || deadline?.didTimeout) {
    do {
      const queue = requested.size ? requested : pending
      const task = queue.values().next().value
      if (!task) break
      if (task()) queue.delete(task)
    } while (performance.now() < end)
  }
  if (pending.size || requested.size) {
    // Limit speculative painting to one slice per frame, even on fast devices.
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      schedule()
    })
  }
}

export function duringIdle(task: () => boolean, priority = false) {
  const queue = priority ? requested : pending
  queue.add(task)
  schedule()
  return () => {
    queue.delete(task)
  }
}

// Rendering on demand finishes the very same plan the idle queue started.
// Nothing gets drawn twice, including for a user who clicks immediately.
export function progressive<T>(steps: Generator<void, T>) {
  let result: IteratorReturnResult<T> | undefined
  function advance() {
    if (!result) {
      const next = steps.next()
      if (next.done) result = next
    }
    return !!result
  }
  function finish() {
    while (!result) advance()
    return result.value
  }
  return { advance, finish }
}
