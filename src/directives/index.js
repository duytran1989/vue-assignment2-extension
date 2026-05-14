// v-focus: Automatically focuses an input element when it is mounted into the DOM.
// Usage: <input v-focus />
export const vFocus = {
  mounted(el) {
    el.focus()
  }
}

// v-click-outside: Calls the bound function when the user clicks outside the element.
// Usage: <div v-click-outside="closeMenu">...</div>
export const vClickOutside = {
  mounted(el, binding) {
    el._outsideHandler = (e) => {
      if (!el.contains(e.target)) binding.value(e)
    }
    document.addEventListener('pointerdown', el._outsideHandler)
  },
  unmounted(el) {
    document.removeEventListener('pointerdown', el._outsideHandler)
  }
}
