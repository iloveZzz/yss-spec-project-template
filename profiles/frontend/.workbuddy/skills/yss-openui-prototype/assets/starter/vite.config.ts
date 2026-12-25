import { createHash } from 'node:crypto'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

import { projectHash } from './project.mjs'

export default defineConfig({
  define: {
    __OPENUI_PROJECT_ID__: JSON.stringify(
      createHash('sha256')
        .update(process.env.OPENUI_PROJECT_ID || fileURLToPath(new URL('.', import.meta.url)))
        .digest('hex'),
    ),
    __OPENUI_PROJECT_HASH__: JSON.stringify(projectHash()),
  },
  plugins: [
    {
      name: 'design-source-hash',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('?raw&designHash')) return
        // Hash Vite's raw module locally. The browser needs only the digest.
        const sha = createHash('sha256').update(code.replaceAll('\\r\\n', '\\n')).digest('hex')
        return { code: 'export default ' + JSON.stringify(sha), map: null }
      },
    },
    vue(),
    tailwindcss(),
  ],
  resolve: {
    alias: [
      {
        find: '@/registry/new-york-v4/ui',
        replacement: fileURLToPath(new URL('./src/components/ui', import.meta.url)),
      },
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
})
