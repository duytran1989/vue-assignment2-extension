import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { vFocus, vClickOutside } from './directives/index.js'
import './style.css'

const app = createApp(App)
app.use(router)
app.directive('focus', vFocus)
app.directive('click-outside', vClickOutside)
app.mount('#app')
