import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { vFocus, vClickOutside } from './directives/index.js'
import { toastPlugin } from './plugins/toast.js'
import './style.css'

const app = createApp(App)

app.use(router)
app.use(toastPlugin)      // registers provide(TOAST_KEY, manager) app-wide

app.directive('focus', vFocus)
app.directive('click-outside', vClickOutside)

app.mount('#app')
