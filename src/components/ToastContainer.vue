<template>
  <!--
    Teleport renders this entire subtree directly into <body>,
    bypassing the normal component hierarchy. This means z-index
    and stacking context issues are eliminated — toasts always
    appear on top of everything, regardless of where this component
    is placed in the template.
  -->
  <Teleport to="body">
    <div class="toast-portal" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="toast" tag="div" class="toast-stack">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="toast"
          :class="'toast--' + toast.type"
          role="alert"
          :aria-label="toast.type + ': ' + toast.message"
        >
          <span class="toast__icon" aria-hidden="true">{{ ICONS[toast.type] }}</span>
          <span class="toast__msg">{{ toast.message }}</span>

          <!-- Optional action button (e.g. "Undo") -->
          <button
            v-if="toast.action"
            class="toast__action"
            @click="handleAction(toast)"
          >{{ toast.action.label }}</button>

          <button
            class="toast__close"
            @click="dismiss(toast.id)"
            aria-label="Dismiss notification"
          >✕</button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { useToast } from '../plugins/toast.js'

const { toasts, dismiss } = useToast()

const ICONS = {
  success: '✓',
  error:   '✕',
  warning: '⚠',
  info:    'ℹ'
}

function handleAction(toast) {
  toast.action.handler()
  dismiss(toast.id)
}
</script>

<style>
/* Not scoped — these styles apply to the Teleported DOM which lives
   outside this component's shadow, so scoped styles would not reach it. */

.toast-portal {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 9999;
  pointer-events: none;
}

.toast-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-end;
}

.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-radius: 12px;
  min-width: 260px;
  max-width: 420px;
  font-size: 0.9rem;
  font-family: var(--font-body, system-ui, sans-serif);
  font-weight: 500;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  pointer-events: all;
  border-left: 4px solid currentColor;
  word-break: break-word;
}

/* Type variants */
.toast--success {
  background: #f0faf4;
  color: #1e6e2d;
}
.toast--error {
  background: #fdf0ef;
  color: #c0392b;
}
.toast--warning {
  background: #fef9e7;
  color: #7d6608;
}
.toast--info {
  background: #eaf4fb;
  color: #1a5c8a;
}

/* Dark mode variants */
[data-theme="dark"] .toast--success { background: #162518; color: #7abf88; }
[data-theme="dark"] .toast--error   { background: #2e1a18; color: #e88074; }
[data-theme="dark"] .toast--warning { background: #2a2010; color: #d4b84a; }
[data-theme="dark"] .toast--info    { background: #141e2a; color: #7ab8d9; }

.toast__icon {
  font-size: 1rem;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: currentColor;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
}

.toast__msg { flex: 1; line-height: 1.45; }

.toast__action {
  background: currentColor;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  font-family: var(--font-body, system-ui, sans-serif);
  white-space: nowrap;
  flex-shrink: 0;
  opacity: 0.85;
}
.toast__action:hover { opacity: 1; }

.toast__close {
  background: transparent;
  border: none;
  color: inherit;
  opacity: 0.55;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 2px 4px;
  border-radius: 4px;
  flex-shrink: 0;
  transition: opacity 0.15s;
  font-family: var(--font-body, system-ui, sans-serif);
}
.toast__close:hover { opacity: 1; }

/* Enter/leave transitions for TransitionGroup */
.toast-enter-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
  position: absolute;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(40px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(40px);
}
.toast-move {
  transition: transform 0.25s ease;
}

/* Mobile — full width at bottom */
@media (max-width: 640px) {
  .toast-portal {
    bottom: 16px;
    right: 16px;
    left: 16px;
  }
  .toast-stack { align-items: stretch; }
  .toast { min-width: unset; max-width: unset; }
}
</style>
