import './assets/main.css'
import { createApp } from 'vue'
import router from './router/index'
import { createPinia } from 'pinia'
import App from './App.vue'
import 'element-plus/dist/index.css'
import './assets/theme.css'
import { applyTheme, loadThemeId } from './theme/themes'

applyTheme(loadThemeId())

const pinia = createPinia()
const app = createApp(App)

app.use(router)
app.use(pinia)
app.mount('#app')
