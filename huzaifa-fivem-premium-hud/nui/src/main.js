import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { MotionPlugin } from '@vueuse/motion'
import App from './App.vue'
import { isEnvBrowser } from './composables/useNui'
import './styles/main.css'

const app = createApp(App)
app.use(createPinia())
app.use(MotionPlugin)
app.mount('#app')

// Outside FiveM, paint a fake game backdrop and start the data simulator
// so the whole HUD can be developed and reviewed in a normal browser.
if (isEnvBrowser()) {
  document.body.classList.add('dev-preview')
  import('./utils/devMock').then(({ startDevMock }) => startDevMock())
}
