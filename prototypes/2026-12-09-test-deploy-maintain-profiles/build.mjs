// node build.mjs [path/to/yss-cli] reads the current UI worktree, including uncommitted UI changes.
import { createHash } from 'node:crypto'
import { cp, mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile, rename } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { parseArgs } from 'node:util'

const here = dirname(fileURLToPath(import.meta.url))
const { positionals } = parseArgs({ allowPositionals: true })
const cli = resolve(positionals[0] ?? join(here, '../../../yss-cli'))
const ui = join(cli, 'ui')
const stage = await mkdtemp(join(tmpdir(), 'yss-profile-ui-'))
const source = join(stage, 'src')
const read = (path) => readFile(path, 'utf8')
const uiRequire = createRequire(join(ui, 'package.json'))
const pkg = (name) => import(pathToFileURL(uiRequire.resolve(name)).href)
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
const initialPage = '/projects/integration?section=maintenance&operation=attach'

function substitute(text, needle, replacement) {
  if (text.split(needle).length !== 2) throw new Error('工作台结构已变化，请重新核对 ' + needle.slice(0, 80))
  return text.replace(needle, () => replacement)
}
async function adapt(path, substitutions) {
  const target = join(source, path)
  let content = await read(target)
  for (const [before, after] of substitutions) content = substitute(content, before, after)
  await writeFile(target, content)
}
const inactive = "此功能在完整工作台中提供"
const sources = [
  'ui/src/App.vue','ui/src/views/Settings/index.vue','ui/src/views/Projects/index.vue',
  'ui/src/views/ProjectDetail/index.vue','ui/src/views/Jobs/index.vue','ui/src/views/Workbench/index.vue',
  'ui/src/components/EngineeringPanel.vue','ui/src/components/WorkbenchRail.vue','ui/src/components/WorkbenchProjectRail.vue',
  'ui/src/components/WorkbenchRailIcon.vue','ui/src/components/SingleSelect.vue','ui/src/assets/rail-felt-glyphs.webp',
  'ui/src/styles/main.css','ui/src/styles/glass.css','ui/src/styles/motion.css','ui/src/styles/theme.css','ui/src/styles/tokens.css',
  'ui/DESIGN.md','ui/pnpm-lock.yaml','src/workbench/engineering.rs',
  'prototypes/2026-11-26-workbench-side-rail/src/App.vue',
  'prototypes/2026-12-05-dsh-workbench-integration/src/WorkbenchHome.vue',
  'workbench-node/src/protocol/contracts/bot-profiles.ts',
  'ui/src/services/workbench-bots.ts','ui/src/views/Bots/index.vue','ui/src/views/Bots/workspace.css',
  'ui/src/views/Bots/components/AssistantFields.vue','ui/src/views/Bots/components/AssistantConfiguration.vue',
  'ui/src/views/Bots/components/AssistantPreferences.vue','ui/src/views/Bots/components/BotRuntimeFields.vue',
  'ui/src/views/Bots/components/BotSidebar.vue','ui/src/views/Bots/components/BotSetupGuidePanel.vue',
  'ui/src/views/Bots/components/BotSetupProposalCard.vue','ui/src/views/Bots/components/BotRoundCard.vue',
  'ui/src/views/Bots/components/BotScopeDialog.vue','ui/src/views/Bots/components/BotComposerInput.vue',
  'ui/src/views/Bots/hooks/useBotCreation.ts','ui/src/views/Bots/hooks/useBots.ts',
  'prototypes/2026-12-02-workbench-bots/src/BotFields.vue','prototypes/2026-12-02-workbench-bots/src/AssistantSettings.vue',
]

try {
  await cp(join(ui, 'src'), source, { recursive: true })
  await symlink(join(ui, 'node_modules'), join(stage, 'node_modules'), 'dir')
  await writeFile(join(stage, 'package.json'), '{"private":true,"type":"module"}')
  await mkdir(join(source, 'profile-demo'))
  for (const file of ['ProfilePreview.vue', 'engineeringDemo.ts', 'botDemo.ts', 'workbenchDemo.ts']) {
    await cp(join(here, file), join(source, 'profile-demo', file))
  }
  for (const file of (await readdir(join(source, 'components/ui/select'))).sort()) sources.push('ui/src/components/ui/select/' + file)
  const snapshot = {}
  for (const path of sources) {
    const file = path.startsWith('ui/src/') ? join(source, path.slice(7)) : join(cli, path)
    snapshot[path] = digest(await readFile(file))
  }
  const baseline = digest(JSON.stringify(snapshot))
  const version = (await read(join(cli, 'Cargo.toml'))).match(/^version = "([^"]+)"/m)[1]
  await adapt('profile-demo/engineeringDemo.ts', [['__PREVIEW_CLI_VERSION__', version + '（示例）']])
  await adapt('views/Bots/index.vue', [
    ["import AssistantFields from", "import { skillStatus, skillRevision } from '@/profile-demo/botDemo'\nimport AssistantFields from"],
    ["const setupGuideOpen = shallowRef(false)", "const setupGuideOpen = shallowRef(false)\nwatch(skillRevision, () => { configurationRevision.value++ })"],
    ['      <BotContextBanners', '      <p v-if="profileOwner && skillStatus(profileOwner.id)" class="bot-notice" role="status">{{ skillStatus(profileOwner.id) }}</p>\n      <BotContextBanners'],
  ])
  await adapt('views/Bots/components/AssistantPreferences.vue', [
    ["import BotMemoryTidyDrawer", "import { skillRevision } from '@/profile-demo/botDemo'\nimport BotMemoryTidyDrawer"],
    ["const reload = ref(0)", "const reload = ref(0)\nwatch(skillRevision, () => { reload.value++ })"],
  ])
  await adapt('views/Bots/components/BotSetupGuidePanel.vue', [
    ['帮我建一个 Spec 规格审查助手、一个前端实现助手，再建一个前端研发协作频道把他们放进“前端研发”文件夹', '创建测试助手」或「创建部署助手'],
  ])
  // The fixtures contain plain-text messages. Use the workbench's own lightweight renderer.
  await adapt('views/Jobs/components/ConversationMessage.vue', [
    ["markdownRequest ??= import('./AssistantMarkdown.vue')\n    .then(module => (loadedMarkdown = module))\n    .catch(() => {\n      markdownRequest = undefined\n      return undefined\n    })", 'markdownRequest ??= Promise.resolve(undefined)'],
  ])

  // The workbench supplies the form, role labels and evidence rows. The fixture can also simulate a concurrent write.
  await adapt('components/EngineeringPanel.vue', [
    ['import LoadingIndicator', "import { activePreview, directoryRevision, enabledOperations, isCurrent, jobLocations } from '@/profile-demo/engineeringDemo'\nimport LoadingIndicator"],
    ['({ value: item.id, label: item.label })', "({ value: item.id, label: item.label, disabled: !enabledOperations.has(item.id) })"],
    ['previewSource.value === JSON.stringify(request.value)', 'previewSource.value === JSON.stringify(request.value) && isCurrent(preview.value.id)'],
    ['    const result = await inspectEngineering(root)', '    const revision = directoryRevision(root)\n    const result = await inspectEngineering(root)'],
    ['if (root === values.root) inspection.value', 'if (root === values.root && revision === directoryRevision(root)) inspection.value'],
    ['watch(recipe, (id) => {', `watch(() => directoryRevision(values.root ?? ''), () => {
  if (inspection.value && !busy.value) void inspect()
})
watch([preview, previewCurrent], ([item, current]) => {
  activePreview.value = current && item ? item.id : ''
})
watch(recipe, (id) => {`],
    ["    await router.push(`/jobs/${job.id}`)", `    const path = values.root === props.rootPath && route.path.startsWith('/projects/') ? route.path : '/settings'
    const section = path === '/settings' ? 'engineering' : 'maintenance'
    jobLocations.set(job.id, router.resolve({ path, query: { section, operation: operation.value, ...(path === '/settings' ? { root: values.root } : {}) } }).fullPath)
    await router.push('/jobs/' + job.id)`],
  ])
  // Retain the actual navigation geometry and labels. Other modules are visible for orientation.
  await adapt('components/WorkbenchRail.vue', [
    ['          <RouterLink\n            :to="item.path"', `          <component :is="['/workbench', '/projects', '/bots'].includes(item.path) ? 'RouterLink' : 'span'"
            :role="['/workbench', '/projects', '/bots'].includes(item.path) ? undefined : 'link'"
            :aria-disabled="['/workbench', '/projects', '/bots'].includes(item.path) ? undefined : 'true'"
            :title="['/workbench', '/projects', '/bots'].includes(item.path) ? undefined : '${inactive}'"
            :to="['/workbench', '/projects', '/bots'].includes(item.path) ? item.path : undefined"`],
    ['{{ item.label }}</span>\n          </RouterLink>', '{{ item.label }}</span>\n          </component>'],
  ])
  await adapt('views/Settings/index.vue', [
    [':value="item.value">{{ item.label }}</TabsTrigger>', ':value="item.value" :disabled="![\'general\', \'engineering\'].includes(item.value)">{{ item.label }}</TabsTrigger>'],
    ['<CollapsibleTrigger>程序重启</CollapsibleTrigger>', '<CollapsibleTrigger disabled title="'+inactive+'">程序重启</CollapsibleTrigger>'],
  ])
  await adapt('views/ProjectDetail/index.vue', [
    [':value="item.value">{{ item.label }}</TabsTrigger>', ':value="item.value" :disabled="![\'specs\', \'maintenance\'].includes(item.value)">{{ item.label }}</TabsTrigger>'],
    ['v-if="canEdit" variant="outline" @click="editProject"', 'v-if="canEdit" variant="outline" disabled title="'+inactive+'"'],
  ])
  await adapt('views/Projects/index.vue', [
    ['<Button :disabled="!catalog" @click="edit()">', '<Button disabled title="'+inactive+'">'],
    [':disabled="saving" @click="edit(project)"', 'disabled title="'+inactive+'"'],
    [' 的更多操作`" :disabled="saving"', ' 的更多操作`" disabled title="'+inactive+'"'],
  ])
  await adapt('views/Projects/components/HomeManager.vue', [
    [':aria-expanded="importOpen"', 'disabled title="'+inactive+'" :aria-expanded="importOpen"'],
  ])
  // These agent-only views cannot be reached by engineering jobs, and unrelated settings are disabled above.
  const outOfScope = ['views/Jobs/components/JobConversation.vue','views/Jobs/components/AgentDiffPanel.vue',
    'views/Jobs/components/RunArtifacts.vue','views/PiWorkspace/components/PiRoundFileChanges.vue',
    'views/Settings/components/PiSettingsPanel.vue','views/Settings/components/BackupForms.vue','views/Settings/components/StorageMaintenance.vue',
    'views/Jobs/components/AssistantA2ui.vue','views/Bots/components/BotIterationWorkspace.vue']
  for (const path of outOfScope) await writeFile(join(source, path), '<template><span hidden /></template>')
  await writeFile(join(source, 'hooks/useRealtimeTopic.ts'), 'export function useRealtimeTopic() {}\n')

  await writeFile(join(source, 'router/index.ts'), `import { shallowRef } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import { demoNotice } from '@/profile-demo/engineeringDemo'
import Workbench from '@/views/Workbench/index.vue'
import Projects from '@/views/Projects/index.vue'
import ProjectDetail from '@/views/ProjectDetail/index.vue'
import Settings from '@/views/Settings/index.vue'
import Jobs from '@/views/Jobs/index.vue'
import Bots from '@/views/Bots/index.vue'
export const pendingRoute = shallowRef(), failedRoute = shallowRef(), lastWorkbenchRoute = shallowRef('/workbench')
export const retryFailedRoute = () => router.replace('${initialPage}')
export const router = createRouter({ history: createWebHashHistory(), routes: [
  {path:'/', redirect:'${initialPage}'},
  {path:'/workbench', component:Workbench, meta:{lightweight:true}}, {path:'/projects',component:Projects,meta:{lightweight:true}},
  {path:'/projects/:projectId',component:ProjectDetail,meta:{lightweight:true,projectDetail:true}},
  {path:'/settings',component:Settings}, {path:'/jobs/:jobId?',component:Jobs},
  {path:'/bots',name:'workbench-bots',component:Bots,meta:{conversationWorkspace:'bots',lightweight:true}},
  {path:'/:pathMatch(.*)*', component:Workbench},
] })
router.beforeEach((to, from) => {
  if (to.matched[0]?.path !== '/:pathMatch(.*)*') return
  demoNotice.value = '此入口超出演示范围。可从产品工程或本机设置进入工程维护。'
  return from.matched.length ? false : '${initialPage}'
})
`)
  await writeFile(join(source, 'demo-entry.ts'), `import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { PiniaColada } from '@pinia/colada'
import './styles/main.css'
import './styles/glass.css'
import { vScrollEdges } from './directives/scrollEdges'
import App from './profile-demo/ProfilePreview.vue'
import { router } from './router'
import { installDemoTransport } from './profile-demo/workbenchDemo'
installDemoTransport()
createApp(App).use(createPinia()).use(PiniaColada).use(router).directive('scroll-edges', vScrollEdges).mount('#app')`)
  await writeFile(join(stage, 'index.html'), '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>工程维护 · YSS 工作台原型</title></head><body><div id="app"></div><script type="module" src="/src/demo-entry.ts"></script></body></html>')

  const [{ build }, vue, tailwind] = await Promise.all([pkg('vite'), pkg('@vitejs/plugin-vue'), pkg('@tailwindcss/vite')])
  await build({ root: stage, configFile: false, publicDir: false, base: './', logLevel: 'error',
    plugins: [vue.default(), tailwind.default()], resolve: { alias: [
      { find: '@', replacement: source }, { find: '@yss/protocol', replacement: join(cli, 'workbench-node/src/protocol') },
      { find: /^(?:\.\.\/)+workbench-node\/src\/protocol\//, replacement: join(cli, 'workbench-node/src/protocol') + '/' },
    ] },
    build: { modulePreload: false, cssCodeSplit: false, license: true, assetsInlineLimit: () => true,
      rolldownOptions: { output: { codeSplitting: false } } } })
  const dist = join(stage, 'dist')
  const files = await readdir(join(dist, 'assets'))
  const asset = async (ext) => {
    const entries = files.filter(name => name.endsWith(ext))
    if (entries.length !== 1) throw new Error('离线文件需一个 ' + ext + ' 资源：' + entries.join(', '))
    return read(join(dist, 'assets', entries[0]))
  }
  const proof = JSON.stringify({ baseline, files: snapshot })
  const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'"
  // file:// can share storage between local documents. Keep production reads and writes inside this document.
  const storage = `for(const name of ['localStorage','sessionStorage']){
    const data=new Map();const store={get length(){return data.size},getItem:k=>data.get(String(k))??null,
      setItem:(k,v)=>data.set(String(k),String(v)),removeItem:k=>data.delete(String(k)),clear:()=>data.clear(),key:n=>[...data.keys()][n]??null};
    Object.defineProperty(window,name,{value:store});}
    sessionStorage.setItem('workbench.token','offline-profile-prototype');`
  const scriptSafe = (s) => s.replace(/<\/script/gi, '<\\/script')
  const notices = await Promise.all(['SHADCN-LICENSE.txt','YSS-DESIGN-LICENSE.txt'].map(n => read(join(ui, 'provenance', n))))
  const license = (await readdir(join(dist,'.vite'))).find(n => n.startsWith('license'))
  if (license) notices.push(await read(join(dist,'.vite',license)))
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${csp}"><title>工程维护 · YSS 工作台原型</title><style>${await asset('.css')}</style></head><body><div id="app"></div><script>${storage}</script><script type="module">${scriptSafe(await asset('.js'))}</script><script id="ui-provenance" type="application/json">${proof}</script><script type="text/plain" id="licenses">${scriptSafe(notices.join('\n\n'))}</script></body></html>`
  const output = join(here, 'preview-current.html')
  const temporary = join(here, '.' + basename(stage) + '.html')
  await writeFile(temporary, html)
  await rename(temporary, output)
  console.log('页面 SHA-256', digest(html), '界面基线', baseline, '字节', Buffer.byteLength(html))
} finally {
  await rm(stage, { recursive: true, force: true })
}
