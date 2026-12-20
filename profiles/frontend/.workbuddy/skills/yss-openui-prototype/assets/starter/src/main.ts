import { createApp } from 'vue'
import { createAppearance } from './appearance'
import App from './App.vue'
import './style.css'
import './platform.css'
import './appearance/desktop.css'

createApp(App).use(createAppearance('openui:' + location.pathname)).mount('#app')
