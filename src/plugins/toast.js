import { reactive, inject } from 'vue'

// Symbol key used with provide/inject — prevents naming collisions
export const TOAST_KEY = Symbol('toast')

// A single shared reactive array lives outside any component.
// This means any component that calls useToast() sees the same queue.
const toasts = reactive([])

function createManager() {
  function show(message, { type = 'info', duration = 3500, action = null } = {}) {
    const id = crypto.randomUUID()
    toasts.push({ id, message, type, duration, action })

    // Auto-dismiss after `duration` ms (pass duration: 0 to disable)
    if (duration > 0) {
      setTimeout(() => dismiss(id), duration)
    }
    return id
  }

  // Convenience wrappers for each severity level
  const success = (msg, opts) => show(msg, { ...opts, type: 'success' })
  const error   = (msg, opts) => show(msg, { ...opts, type: 'error' })
  const warning = (msg, opts) => show(msg, { ...opts, type: 'warning' })
  const info    = (msg, opts) => show(msg, { ...opts, type: 'info' })

  function dismiss(id) {
    const idx = toasts.findIndex(t => t.id === id)
    if (idx !== -1) toasts.splice(idx, 1)
  }

  return { toasts, show, success, error, warning, info, dismiss }
}

// Singleton manager — one per app instance
const manager = createManager()

// ─── Vue Plugin ────────────────────────────────────────────────────────────
// Vue plugins must expose an `install(app)` function.
// We use provide() so any component can call inject(TOAST_KEY) to get the manager.
export const toastPlugin = {
  install(app) {
    app.provide(TOAST_KEY, manager)
  }
}

// ─── Composable ────────────────────────────────────────────────────────────
// Wraps inject() with a helpful error if used outside a component tree.
export function useToast() {
  const toast = inject(TOAST_KEY)
  if (!toast) {
    throw new Error(
      '[useToast] Plugin not installed. Call app.use(toastPlugin) in main.js.'
    )
  }
  return toast
}
