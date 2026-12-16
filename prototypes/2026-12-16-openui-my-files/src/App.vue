<script setup lang="ts">
import { computed, h, nextTick, ref, onMounted, onUnmounted } from 'vue'
import { createReusableTemplate } from '@vueuse/core'
import {
  Bell,
  Check,
  ChevronRight,
  Clock,
  Download,
  Folder,
  FolderOpen,
  Funnel,
  LayoutGrid,
  Menu,
  MessageCirclePlus,
  Plus,
  Search,
  Sparkles,
  Copy,
  Star,
  Trash2,
  Upload,
  X,
  SlidersHorizontal,
  Grid2x2Plus,
} from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogHeader } from '@/components/ui/dialog'
import { block } from './kit/scene'
import { createRevision, type Revision } from './kit/revision'
import { move } from './kit/document'
import Surface from './kit/RevisionSurface.vue'
import QueryForm from './kit/QueryForm.vue'
import Artwork from './Artwork.vue'
import FileMark from './FileMark.vue'
import { useFiles, kinds, labels, type Area, type Item, type Kind } from './files'
import page from './page.oui?raw'

const {
  items,
  dirs,
  area,
  parent,
  query,
  type,
  sort,
  list,
  title,
  term,
  directory,
  visibleFolders,
  count,
  visible,
  clear,
  navigate,
  visit,
  add,
} = useFiles()
const [DefineNav, Nav] = createReusableTemplate<{ links: Area[] }>()
const [DefineSearch, SearchBar] = createReusableTemplate()
const [DefineTools, Tools] = createReusableTemplate<{ commands: string[] }>()
const [DefineFolders, Folders] = createReusableTemplate<{ counts: boolean }>()
const [DefineGallery, Gallery] = createReusableTemplate<{ dates: boolean; stars: boolean }>()
const [DefineActions, Actions] = createReusableTemplate()
const scene: Revision = createRevision(
  page,
  {
    FileNavigation: block(
      (keys) => h(Nav, { links: keys.filter((k) => Object.hasOwn(labels, k)) as Area[] }),
      ['create', 'import', 'assistant', 'templates', ...Object.keys(labels)],
    ),
    SearchHeader: block(() => h(SearchBar), ['search', 'download', 'notifications', 'account']),
    FileToolbar: block((keys) => h(Tools, { commands: keys }), ['filter', 'sort', 'view']),
    FolderGrid: block((keys) => h(Folders, { counts: keys.includes('count') }), ['open'], ['count']),
    FileGallery: block(
      (keys) => h(Gallery, { dates: keys.includes('updated'), stars: keys.includes('star') }),
      ['preview'],
      ['star', 'updated'],
    ),
    FileActions: block(() => h(Actions), ['create', 'rename', 'remove', 'restore']),
  },
  {
    name: '我的文件',
    version: '1',
    changes: {
      文件前移: ({ order }) => move(order, 'FileGallery', 'FileToolbar'),
      文件夹前移: ({ order }) => move(order, 'FolderGrid', 'FileToolbar'),
      隐藏更新时间: ({ nodes }) => {
        nodes.FileGallery = nodes.FileGallery.filter((x) => x !== 'updated')
      },
      恢复更新时间: ({ nodes }) => {
        if (!nodes.FileGallery.includes('updated')) nodes.FileGallery.push('updated')
      },
      排序按钮前移: ({ nodes }) => move(nodes.FileToolbar, 'sort'),
    },
  },
)
const icons = { home: Folder, shared: Copy, stars: Star, trash: Trash2, recent: Clock }
const menu = ref(''),
  expanded = ref(false),
  sidebar = ref(false)
const active = ref<Item>(),
  name = ref(''),
  error = ref(''),
  kind = ref<Kind | '文件夹'>('流程图'),
  template = ref<number>()
const status = ref(''),
  searchInput = ref<HTMLInputElement>(),
  upload = ref<HTMLInputElement>()
const panel = ref<'新建' | '重命名' | '文件预览' | '从模板新建' | 'AI助手' | ''>('')
const orders = computed(() => [
  ...(area.value === 'recent' ? ['最近打开优先'] : []),
  '更新时间从新到旧',
  '更新时间从旧到新',
  '名称升序',
  '名称降序',
])
const notifications = ref<string[]>([])
const templates = items.value.slice(0, 6).map((file) => ({ ...file }))
const creationKinds = computed(() =>
  parent.value ? (['流程图', '思维导图'] as const) : (['流程图', '思维导图', '文件夹'] as const),
)
const urls: string[] = []
let timer: number | undefined
function notify(message: string) {
  status.value = message
  notifications.value.unshift(message)
  clearTimeout(timer)
  timer = window.setTimeout(() => (status.value = ''), 2400)
}
function editLayout() {
  sidebar.value = false
  scene.edit()
}
function selectImport() {
  sidebar.value = false
  upload.value?.click()
}
function closeMenu() {
  menu.value = ''
}
function toggle(value: string) {
  menu.value = menu.value === value ? '' : value
}
function keydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    closeMenu()
    sidebar.value = false
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !panel.value && !scene.editing.value) {
    e.preventDefault()
    searchInput.value?.focus()
  }
}
onMounted(() => {
  window.addEventListener('click', closeMenu)
  window.addEventListener('keydown', keydown)
})
onUnmounted(() => {
  window.removeEventListener('click', closeMenu)
  window.removeEventListener('keydown', keydown)
  clearTimeout(timer)
  urls.forEach((url) => URL.revokeObjectURL(url))
})
function go(a: Area, dir = 0) {
  navigate(a, dir)
  sidebar.value = false
  closeMenu()
}
function preview(file: Item) {
  active.value = file
  panel.value = '文件预览'
  if (!file.removed) visit(file)
}
function start(mode: '新建' | '重命名' | 'AI助手' | '从模板新建', art?: number) {
  sidebar.value = false
  closeMenu()
  error.value = ''
  template.value = art
  kind.value = mode === 'AI助手' || art === 8 || art === 15 ? '思维导图' : '流程图'
  name.value =
    mode === '重命名'
      ? active.value!.name
      : art === undefined
        ? ''
        : (templates.find((i) => i.art === art)?.name || '模板') + ' 副本'
  panel.value = mode
}
function save() {
  const text = name.value.trim()
  if (!text) {
    error.value = '请输入名称'
    return
  }
  if (/[\\/]/.test(text)) {
    error.value = '名称不能包含路径分隔符'
    return
  }
  const renaming = panel.value === '重命名'
  const target = renaming ? active.value!.parent : parent.value
  const folder = !renaming && kind.value === '文件夹'
  if (
    folder
      ? dirs.value.some((d) => d.name === text)
      : items.value.some(
          (f) =>
            !f.removed && f.parent === target && f.name === text && (!renaming || f.id !== active.value?.id),
        )
  ) {
    error.value = '已存在同名' + (folder ? '文件夹' : '文件') + '，请换一个名称'
    return
  }
  if (renaming) {
    Object.assign(active.value!, { name: text, date: '刚刚', stamp: Date.now() })
    panel.value = '文件预览'
    notify('文件已重命名')
    return
  }
  if (kind.value === '文件夹') {
    dirs.value.unshift({ id: dirs.value.length + 1, name: text })
  } else add(text, kind.value, { art: template.value })
  go('home', target)
  panel.value = ''
  notify('已新建' + (folder ? '文件夹' : '文件') + '「' + text + '」')
}
function star(f: Item) {
  f.star = !f.star
  notify(f.star ? '已添加到收藏' : '已取消收藏')
}
function remove(f: Item) {
  if (
    f.removed &&
    items.value.some((other) => !other.removed && other.parent === f.parent && other.name === f.name)
  ) {
    let n = 1
    const stem = f.name
    do {
      f.name = stem + ' (' + n + ')'
      n++
    } while (
      items.value.some(
        (other) => other !== f && !other.removed && other.parent === f.parent && other.name === f.name,
      )
    )
  }
  f.removed = !f.removed
  panel.value = ''
  notify(f.removed ? '文件已移入回收站' : '已还原到原位置')
}
function importLocal(e: Event) {
  const input = e.target as HTMLInputElement
  const files = Array.from(input.files || [])
  let count = 0
  for (const file of files) {
    if (items.value.some((f) => !f.removed && f.parent === parent.value && f.name === file.name)) continue
    const image = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)
      ? URL.createObjectURL(file)
      : undefined
    if (image) urls.push(image)
    add(file.name, image ? '图片' : '其他', { image })
    count++
  }
  if (count) go('home', parent.value)
  if (files.length) notify('已导入 ' + count + ' 个文件' + (files.length > count ? '，同名文件已跳过' : ''))
  input.value = ''
}
function download() {
  const data = visible.value.map(({ name, kind, date }) => ({ name, kind, date }))
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = title.value + '-文件清单.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
  notify('已导出 ' + data.length + ' 个文件的清单')
}
function resetSearch() {
  query.value = ''
  nextTick(() => searchInput.value?.focus())
}
</script>

<template>
  <div class="drive">
    <DefineNav v-slot="{ links }">
      <div v-if="sidebar" class="veil" @click="sidebar = false"></div>
      <aside :class="{ revealed: sidebar }">
        <div class="brand-line">
          <button aria-label="ProcessOn 工作区" class="brand" @click.stop="toggle('spaces')">
            <span class="wordmark" /><span class="triangle" />
          </button>
          <span class="lifetime">终身版</span>
          <div v-if="menu === 'spaces'" class="fly spaces">
            <button @click="go('home')"><Check /> 个人空间</button>
            <button @click="editLayout"><SlidersHorizontal />修改页面组合</button>
          </div>
        </div>
        <div class="primary">
          <button class="blue" @click="start('新建')"><Plus />新建</button>
          <button @click="selectImport"><Upload />导入</button>
          <input ref="upload" type="file" hidden multiple @change="importLocal" />
        </div>
        <nav aria-label="文件导航">
          <div class="ai-line">
            <button @click="start('AI助手')"><Sparkles />AI助手 <b>✦ NEW</b></button
            ><button class="chat" aria-label="新建 AI 对话" @click="start('AI助手')">
              <MessageCirclePlus />
            </button>
          </div>
          <button @click="start('从模板新建')"><Grid2x2Plus />从模板新建</button>
          <div class="divider" />
          <template v-for="k of links" :key="k">
            <div v-if="k === 'trash'" class="divider" />
            <div class="nav-line" :class="{ chosen: area === k && !parent }">
              <button
                v-if="k === 'home'"
                class="expand"
                :aria-expanded="expanded"
                aria-label="展开文件夹"
                @click="expanded = !expanded"
              >
                <span class="triangle" />
              </button>
              <button
                class="nav-entry"
                :aria-current="area === k && !parent ? 'page' : undefined"
                @click="go(k)"
              >
                <component :is="icons[k]" />{{ labels[k] }}
              </button>
            </div>
            <template v-if="k === 'home' && expanded">
              <button
                v-for="folder in dirs"
                :key="folder.id"
                class="nested"
                :class="{ chosen: parent === folder.id }"
                @click="go('home', folder.id)"
              >
                <FolderOpen />{{ folder.name }}
              </button>
            </template>
          </template>
        </nav>
      </aside>
    </DefineNav>
    <DefineSearch>
      <header>
        <button class="square mobile-nav" aria-label="导航" @click="sidebar = true"><Menu /></button>
        <QueryForm class="lookup" @submit="closeMenu">
          <Search />
          <input
            ref="searchInput"
            aria-label="搜索文件"
            v-model="query"
            placeholder="搜索文件/协作文件、文件夹，支持全文检索"
            @keydown.esc="resetSearch"
          />
          <button type="button" aria-label="清空搜索" v-if="query" @click="resetSearch"><X /></button>
        </QueryForm>
        <span class="spacer" />
        <button class="top-icon export" title="下载文件清单" aria-label="下载文件清单" @click="download">
          <Download />
        </button>
        <div class="anchor notices">
          <button class="top-icon" aria-label="消息通知" @click.stop="toggle('notice')"><Bell /></button>
          <div v-if="menu === 'notice'" class="fly">
            <strong>消息通知</strong>
            <p v-if="!notifications.length">暂无新消息</p>
            <p v-for="(m, i) in notifications.slice(0, 5)" :key="i">{{ m }}</p>
          </div>
        </div>
        <div class="anchor">
          <button class="avatar" aria-label="个人中心" @click.stop="toggle('profile')"></button>
          <div v-if="menu === 'profile'" class="fly">
            <strong>个人空间 · 终身版</strong>
            <button @click="scene.edit()"><SlidersHorizontal />修改页面组合</button>
            <button @click="download"><Download />下载文件清单</button>
          </div>
        </div>
      </header>
    </DefineSearch>
    <DefineTools v-slot="{ commands }">
      <div class="tools">
        <h1>
          <template v-if="parent"
            ><button aria-label="返回我的文件" @click="go('home')">我的文件</button><ChevronRight /></template
          ><span>{{ title }}</span>
        </h1>
        <span class="spacer" />
        <div v-for="cmd in commands" class="anchor" :key="cmd">
          <button
            v-if="cmd === 'view'"
            class="square"
            :aria-label="list ? '网格视图' : '列表视图'"
            :title="list ? '网格视图' : '列表视图'"
            @click="list = !list"
          >
            <LayoutGrid v-if="list" /><Menu v-else />
          </button>
          <template v-else>
            <button
              class="square"
              :class="{ on: menu === cmd || (cmd === 'filter' && type !== '全部类型') }"
              :title="cmd === 'filter' ? '筛选' : '排序'"
              :aria-label="cmd === 'filter' ? '筛选' : '排序'"
              :aria-expanded="menu === cmd"
              @click.stop="toggle(cmd)"
            >
              <Funnel v-if="cmd === 'filter'" />
              <svg
                v-else
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                stroke-width="1"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M6 2v16l-4-2M14 18V2l4 2" />
              </svg>
            </button>
            <div class="fly" v-if="menu === cmd">
              <button
                v-for="v in cmd === 'filter' ? ['全部类型', ...kinds] : orders"
                :key="v"
                @click="cmd === 'filter' ? (type = v) : (sort = v)"
              >
                {{ v }}<Check v-if="(cmd === 'filter' ? type : sort) === v" />
              </button>
            </div>
          </template>
        </div>
      </div>
      <div class="results-info" v-if="term || type !== '全部类型'">
        <span v-if="term">“{{ term }}”</span><span v-if="type !== '全部类型'">{{ type }}</span
        >找到 {{ visible.length + visibleFolders.length }} 项<button @click="clear">清除条件</button>
      </div>
    </DefineTools>
    <DefineFolders v-slot="{ counts }">
      <section class="directories" v-if="directory && visibleFolders.length">
        <h2>文件夹</h2>
        <div class="tiles">
          <button
            v-for="folder in visibleFolders"
            :key="folder.id"
            class="folder"
            @click="go('home', folder.id)"
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#ffe68a" d="M.5 5V3.7Q.5.2 4 .2H8Q9 .2 10 1.2L14 6Z" />
              <path fill="#ffb335" d="M.5 4H14q3.6 0 3.6 3.5V14q0 3.7-3.6 3.7H4Q.5 17.7.5 14Z" />
            </svg>
            <span>{{ folder.name }}</span
            ><small v-if="counts && count(folder.id)">{{ count(folder.id) }} 项</small>
          </button>
        </div>
      </section>
    </DefineFolders>
    <DefineGallery v-slot="{ dates, stars }">
      <section v-if="visible.length || !visibleFolders.length" class="documents">
        <h2>文件</h2>
        <div v-if="visible.length" :class="list ? 'rows' : 'tiles'">
          <article v-for="file in visible" :key="file.id" class="file">
            <button
              class="open-file"
              :title="file.name"
              :aria-label="'打开 ' + file.name"
              @click="preview(file)"
            >
              <div class="preview"><Artwork :file="file" /></div>
              <div class="filename">
                <FileMark :mind="file.kind === '思维导图'" /><span>{{ file.name }}</span>
              </div>
              <div v-if="dates" class="date">更新于<i />{{ file.date }}</div>
            </button>
            <button
              v-if="stars && !file.removed"
              class="star"
              :class="{ marked: file.star }"
              :aria-label="(file.star ? '取消收藏 ' : '收藏 ') + file.name"
              @click="star(file)"
            >
              <Star :fill="file.star ? '#ffb337' : 'none'" />
            </button>
          </article>
        </div>
        <div v-else class="nothing">
          <FolderOpen :size="44" />
          <p>
            {{
              term || type !== '全部类型'
                ? '没有匹配的文件'
                : area === 'recent'
                  ? '还没有打开过文件'
                  : area === 'trash'
                    ? '回收站为空'
                    : '暂无文件'
            }}
          </p>
          <button v-if="term || type !== '全部类型'" @click="clear">重置筛选</button
          ><button v-else-if="area === 'home'" @click="start('新建')">新建文件</button
          ><button v-else @click="go('home')">返回我的文件</button>
        </div>
      </section>
    </DefineGallery>
    <DefineActions>
      <Dialog
        :open="!!panel"
        @update:open="
          (v) => {
            if (!v) panel = ''
          }
        "
      >
        <DialogContent class="file-panel" :class="{ large: panel === '文件预览' }">
          <DialogHeader
            ><DialogTitle>{{ panel === '文件预览' ? active?.name : panel }}</DialogTitle>
            <DialogDescription>{{
              panel === '文件预览'
                ? active?.kind + ' · 更新于 ' + active?.date
                : panel === 'AI助手'
                  ? '本地模拟，根据主题生成三分支思维导图。'
                  : panel === '从模板新建'
                    ? '选择一张图，在当前目录创建副本。'
                    : '仅保存在当前预览会话中，刷新后恢复。'
            }}</DialogDescription>
          </DialogHeader>
          <template v-if="panel === '文件预览' && active">
            <div class="large-art"><Artwork :file="active" /></div>
            <div class="row">
              <template v-if="!active.removed">
                <Button variant="outline" @click="star(active)">{{
                  active.star ? '取消收藏' : '收藏'
                }}</Button>
                <Button variant="outline" @click="start('重命名')">重命名</Button> </template
              ><span class="push" /><Button variant="outline" @click="remove(active)">{{
                active.removed ? '还原文件' : '移入回收站'
              }}</Button>
            </div>
          </template>
          <div v-else-if="panel === '从模板新建'" class="templates">
            <button v-for="f in templates" :key="f.id" @click="start('新建', f.art)">
              <Artwork :file="f" /><span>{{ f.name }}</span>
            </button>
          </div>
          <QueryForm v-else class="compose" @submit="save">
            <div v-if="panel === '新建' && template === undefined" class="row">
              <Button
                type="button"
                v-for="k in creationKinds"
                :key="k"
                :variant="kind === k ? 'default' : 'outline'"
                @click="kind = k"
                >{{ k }}</Button
              >
            </div>
            <label for="docname">{{ panel === 'AI助手' ? '主题' : '名称' }}</label>
            <input
              id="docname"
              autofocus
              maxlength="80"
              v-model="name"
              :placeholder="panel === 'AI助手' ? '输入主题' : '请输入名称'"
              @input="error = ''"
            />
            <p v-if="error" role="alert">{{ error }}</p>
            <div class="row end">
              <Button type="button" variant="outline" @click="panel = ''">取消</Button
              ><Button type="submit">{{
                panel === '重命名' ? '保存' : panel === 'AI助手' ? '生成思维导图' : '创建'
              }}</Button>
            </div>
          </QueryForm>
        </DialogContent>
      </Dialog>
    </DefineActions>
    <Surface :scene="scene" />
    <div class="toast" role="status" v-if="status">{{ status }}</div>
  </div>
</template>
