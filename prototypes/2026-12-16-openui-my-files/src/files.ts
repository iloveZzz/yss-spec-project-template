import { computed, ref } from 'vue'

export const kinds = ['流程图', '思维导图', '图片', '其他'] as const
export type Kind = (typeof kinds)[number]
export type Item = {
  id: number
  parent: number
  name: string
  kind: Kind
  date: string
  stamp: number
  art?: number
  image?: string
  topic?: string
  star?: boolean
  shared?: boolean
  removed?: boolean
}
export const labels = { recent: '最近', home: '我的文件', shared: '协作', stars: '收藏', trash: '回收站' }
export type Area = keyof typeof labels
export const folders = [
  { id: 1, name: 'YSS赢时胜' },
  { id: 2, name: 'QIKE科技' },
  { id: 3, name: '技术知识库' },
]
const names = [
  '工程师研发AI交付流程',
  '委外信创技术架构',
  'scrm业务模型与架构设计',
  'O45流程配置',
  '中台新调度系统里程碑规划',
  '国寿海外部署架构设计',
  '数据库',
  '国寿海外应用架构图',
  '联系人标签设置功能设计',
  '数据中台-审批中心-流程设计',
  'SPV解析估值系统架构',
  'QYLC-OA方案3.1',
  '国寿海外总体全景图',
  '流程管理AI',
  '农银委外信创技术架构',
  '数据质量规则梳理',
]
const dates = [
  '7天前',
  '2026-12-08',
  '2026-11-27',
  '2026-11-17',
  '2026-11-17',
  '2026-11-14',
  '2026-11-13',
  '2026-11-13',
  '2026-11-11',
  '2026-11-04',
  '2026-10-27',
  '2026-10-21',
  '2026-10-19',
  '2026-10-10',
  '2026-09-29',
  '2026-09-28',
]
const topics = [
  '研发 设计 构建 测试 部署 维护',
  '服务 网关 数据库',
  '客户关系 联系人',
  '审批 节点',
  '调度 计划',
  '服务器 部署',
  '用户表 角色表',
  '网络 应用',
  '标签管理',
  '数据 审批',
  '估值 核算',
  '安全架构',
  '部署',
  '工单',
  '微服务',
  '数据规则',
]
function samples() {
  const result: Item[] = names.map((name, art) => ({
    id: art + 1,
    name,
    art,
    topic: topics[art],
    kind: art === 8 || art === 15 ? '思维导图' : '流程图',
    date: dates[art],
    stamp: 100 - art,
    parent: 0,
    star: [1, 4, 8].includes(art),
    shared: [2, 5, 6, 9].includes(art),
  }))
  for (const [parent, count] of [
    [1, 12],
    [3, 14],
  ]) {
    for (let i = 0; i < count; i++) {
      const sample = result[(i + parent) % names.length]
      result.push({
        ...sample,
        parent,
        id: result.length + 1,
        name: sample.name + ' · ' + (parent === 1 ? '项目版' : '笔记'),
        shared: false,
        star: false,
      })
    }
  }
  return result
}

export function useFiles() {
  const items = ref(samples()),
    dirs = ref(folders.slice())
  const area = ref<Area>('home'),
    parent = ref(0),
    query = ref(''),
    type = ref('全部类型'),
    sort = ref('更新时间从新到旧')
  const opened = ref<number[]>([]),
    list = ref(false)
  const term = computed(() => query.value.trim().toLocaleLowerCase())
  const title = computed(() => dirs.value.find((d) => d.id === parent.value)?.name || labels[area.value])
  const directory = computed(() => area.value === 'home' && !parent.value && type.value === '全部类型')
  const visibleFolders = computed(() =>
    directory.value
      ? dirs.value
          .filter((d) => d.name.toLocaleLowerCase().includes(term.value))
          .sort((a, b) =>
            sort.value.startsWith('名称')
              ? a.name.localeCompare(b.name, 'zh-CN') * (sort.value === '名称升序' ? 1 : -1)
              : 0,
          )
      : [],
  )
  const count = (id: number) => items.value.filter((x) => x.parent === id && !x.removed).length
  const visible = computed(() =>
    items.value
      .filter((f) => {
        if (!!f.removed !== (area.value === 'trash')) return false
        if (area.value === 'home' && (!term.value || parent.value) && f.parent !== parent.value) return false
        if ((area.value === 'stars' && !f.star) || (area.value === 'shared' && !f.shared)) return false
        if (area.value === 'recent' && !opened.value.includes(f.id)) return false
        return (
          (type.value === '全部类型' || type.value === f.kind) &&
          [f.name, f.topic, f.kind].some((s) => s?.toLocaleLowerCase().includes(term.value))
        )
      })
      .sort((a, b) => {
        if (sort.value.startsWith('名称'))
          return a.name.localeCompare(b.name, 'zh-CN') * (sort.value === '名称升序' ? 1 : -1)
        if (sort.value === '更新时间从旧到新') return a.stamp - b.stamp
        return area.value === 'recent'
          ? opened.value.indexOf(a.id) - opened.value.indexOf(b.id)
          : b.stamp - a.stamp
      }),
  )
  function clear() {
    query.value = ''
    type.value = '全部类型'
  }
  function navigate(target: Area, folder = 0) {
    area.value = target
    parent.value = folder
    clear()
    sort.value = target === 'recent' ? '最近打开优先' : '更新时间从新到旧'
  }
  function visit(f: Item) {
    opened.value = [f.id, ...opened.value.filter((id) => id !== f.id)]
  }
  function add(name: string, kind: Kind, extra: Partial<Pick<Item, 'image' | 'art' | 'topic'>> = {}) {
    const file: Item = {
      id: items.value.length + 1,
      parent: parent.value,
      name,
      kind,
      date: '刚刚',
      stamp: Date.now(),
      ...extra,
    }
    items.value.unshift(file)
    return file
  }
  return {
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
  }
}
