import { createApp } from 'vue'
import { createAppearance } from './appearance'
import App from './App.vue'
import './style.css'

import './appearance/desktop.css'

createApp(App).use(createAppearance('a2ui:' + location.pathname)).mount('#app')
