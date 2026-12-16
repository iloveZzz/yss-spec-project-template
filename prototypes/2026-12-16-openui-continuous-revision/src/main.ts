import { createApp } from 'vue'
import './style.css'

// Keep one dynamic import per loader so each chunk preloads its own theme.
const pages = {
  medical: () => import('./Medical.vue'),
  approval: () => import('./Approval.vue'),
  contacts: () => import('./App.vue'),
}
const sample = new URLSearchParams(location.search).get('sample')
const load = pages[sample === 'medical' || sample === 'approval' ? sample : 'contacts']
load().then(({ default: App }) => createApp(App).mount('#app'))
