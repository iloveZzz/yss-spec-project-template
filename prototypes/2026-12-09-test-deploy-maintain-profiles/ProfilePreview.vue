<script setup lang="ts">
import { computed, nextTick, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { FlaskConical, RotateCcw, ChevronDown } from '@lucide/vue'
import Workbench from '@/App.vue'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { activePreview, availableChanges, concurrentChange, demoNotice, jobs, jobLocations, resetFixtures, samples } from './engineeringDemo'
import { botScenario, changeSkillSource, changeTaskBasis, resetBotDemo } from './botDemo'

const route = useRoute()
const router = useRouter()
const generation = shallowRef(0)
const page = shallowRef<HTMLElement>()
const engineering = computed(() => (route.path === '/settings' && (route.query.section === 'engineering' || (!route.query.section && !!route.query.operation)))
  || (route.path.startsWith('/projects/') && route.query.section === 'maintenance'))
const changes = computed(() => engineering.value ? availableChanges() : { file: false, attach: false })
const job = computed(() => jobs.get(String(route.params.jobId ?? '')))
const chat = computed(() => route.path === '/bots' ? String(route.query.conversation ?? '') : '')
const scenario = computed(() => botScenario(chat.value))
function toggleSource() {
  changeSkillSource(chat.value)
  demoNotice.value = '已更新此助手的示例技能来源。'
}
function toggleBasis() {
  const next = scenario.value?.basis === 'authorized' ? 'inspect' : 'authorized'
  changeTaskBasis(chat.value, next)
  demoNotice.value = next === 'authorized' ? '示例联调环境已授权本次操作，发送任务后使用。' : '此次示例任务仅可核对。'
}
let menuNavigation: Promise<unknown> | undefined
function navigateFromMenu(action: () => Promise<unknown>) {
  menuNavigation = action()
}
function restoreMenuFocus(event: Event) {
  const navigation = menuNavigation
  if (!navigation) return
  event.preventDefault()
  menuNavigation = undefined
  void navigation.then(async () => {
    await nextTick()
    page.value?.querySelector<HTMLElement>('#main')?.focus({ preventScroll: true })
  })
}
watch(demoNotice, (message, _, onCleanup) => {
  if (!message) return
  const timer = setTimeout(() => { if (demoNotice.value === message) demoNotice.value = '' }, 6500)
  onCleanup(() => clearTimeout(timer))
})
watch(() => route.fullPath, () => {
  activePreview.value = ''
  demoNotice.value = ''
})
async function samplePage(item: typeof samples[number]) {
  // An example selects a starting route. It keeps changes made to the other examples.
  activePreview.value = ''
  demoNotice.value = ''
  await router.push({ path: '/projects/' + item.id, query: { section: 'maintenance', operation: item.operation } })
  generation.value++
}
async function restart() {
  resetBotDemo()
  const savedKeys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
  for (const name of savedKeys) if (name?.startsWith('yss.bot.')) localStorage.removeItem(name)
  resetFixtures()
  await samplePage(samples[0])
  demoNotice.value = '工程、助手和执行记录已重置。'
}
async function returnToEngineering() {
  const root = job.value?.roots[0]
  await router.push(jobLocations.get(String(route.params.jobId ?? '')) || { path: '/settings', query: { section: 'engineering', root } })
}
</script>

<template>
  <div ref="page" class="profile-demo">
    <Workbench :key="generation" />
    <aside class="demo-bar" aria-label="原型演示工具">
      <span class="demo-mode"><FlaskConical aria-hidden="true" />离线原型<span class="demo-mode-detail"> · {{ route.path === '/bots' ? '示例助手与任务' : '仅操作示例工程' }}</span></span>
      <span role="status" class="demo-notice">{{ demoNotice }}</span>
      <Button v-if="route.params.jobId" variant="ghost" size="sm" @click="returnToEngineering">返回工程维护</Button>
      <DropdownMenu>
        <DropdownMenuTrigger as-child><Button variant="outline" size="sm">演示场景 <ChevronDown aria-hidden="true" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" :side-offset="7" aria-label="演示场景" @close-auto-focus="restoreMenuFocus">
          <DropdownMenuLabel>示例工程</DropdownMenuLabel>
          <DropdownMenuItem v-for="item in samples" :key="item.id" @select="navigateFromMenu(() => samplePage(item))">{{ item.label }}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem @select="navigateFromMenu(() => router.push('/settings?section=engineering'))">从本机设置进入</DropdownMenuItem>
          <DropdownMenuItem v-if="changes.attach" @select="concurrentChange('attach')">模拟其他会话先接入</DropdownMenuItem>
          <DropdownMenuItem v-if="changes.file" @select="concurrentChange('file')">模拟其他会话修改目标文件</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem @select="navigateFromMenu(() => router.push('/bots'))">进入 Bot 工作区</DropdownMenuItem>
          <template v-if="scenario">
            <DropdownMenuItem @select="toggleSource">{{ scenario.present ? '模拟移除本职技能来源' : '模拟允许来源发现本职技能' }}</DropdownMenuItem>
            <DropdownMenuItem v-if="scenario.integration" @select="toggleBasis">{{ scenario.basis === 'authorized' ? '恢复本次仅核对授权' : '模拟本次执行条件齐备' }}</DropdownMenuItem>
            <DropdownMenuItem v-else disabled>演练任务前请在运行设置绑定联调验证工程</DropdownMenuItem>
          </template>
          <DropdownMenuSeparator />
          <DropdownMenuItem @select="navigateFromMenu(restart)"><RotateCcw aria-hidden="true" />重置全部示例</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </aside>
  </div>
</template>

<style>
.profile-demo { --demo-bar-height: 42px; }
.profile-demo .app-shell:not([data-conversation-workspace='true']),
.profile-demo .app-shell[data-conversation-workspace='true'],
.profile-demo .app-shell .pi-main,
.profile-demo .app-shell .bot-workbench { block-size: calc(100dvh - var(--demo-bar-height)); }
.profile-demo .workbench-rail, .profile-demo .project-rail { inset-block-end: var(--demo-bar-height); }
/* Allow the page scroller to contain both the activity list and expanded raw events. */
.profile-demo .job-tabs { flex: 1 0 auto; }
.profile-demo .job-tabs .activity-result { flex: 1 0 220px; min-block-size: 220px; }
.demo-bar { position: fixed; z-index: 21; inset: auto 0 0; display: flex; align-items: center; gap: 12px; min-width: 0; height: var(--demo-bar-height); padding: 4px 15px; border-block-start: 1px solid var(--workbench-sidebar-divider); background: var(--workbench-sidebar-surface, white); color: var(--brand-color-text-secondary); font-size: 12px; }
.demo-mode { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.demo-mode svg { width: 14px; height: 14px; }
.demo-notice { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.demo-bar [data-slot=button] { min-height: 29px; height: 29px; font-size: 12px; }
@media (width < 720px) {
  .demo-bar { padding-inline: 9px; gap: 4px; }
  .demo-mode-detail { display: none; }
  .demo-notice:not(:empty) { position: absolute; inset: auto 8px calc(100% + 4px); padding: 6px 9px; white-space: normal; overflow-wrap: anywhere; background: var(--workbench-sidebar-surface, white); border: 1px solid var(--workbench-sidebar-divider); border-radius: 6px; }
  .demo-mode { margin-inline-end: auto; }
}
</style>
