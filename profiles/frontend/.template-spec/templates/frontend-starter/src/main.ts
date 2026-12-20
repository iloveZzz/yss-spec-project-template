import { createApp } from 'vue'
import { name } from '../package.json'
import { createAppearance } from './appearance'
import App from './App.vue'
import './styles/main.css'

createApp(App).use(createAppearance(name)).mount('#app')
