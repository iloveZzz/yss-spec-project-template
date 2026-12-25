import type { Layout } from './scene'

export type Document = {
  title?: string
  order: string[]
  ids: Record<string, string>
  nodes: Layout
}

// Read just the editable subset. Never interpret identifiers or expressions as data.
export function readPage(source: string): Document {
  const root =
    /^\s*root\s*=\s*Workspace\s*\(\s*\[([\w,\s]+)\]\s*(?:,\s*("(?:[^"\\]|\\.)*")\s*)?\)/.exec(
      source,
    )
  if (!root) throw Error('第 1 条需要 root = Workspace([…])')
  const refs = root[1].split(',').map((s) => s.trim())
  const ids: Record<string, string> = Object.create(null)
  const byId = new Map<string, string>()
  const nodes: Layout = Object.create(null)
  let rest = source.slice(root[0].length).trim()
  while (rest) {
    const m = /^(\w+)\s*=\s*(\w+)\s*\(\s*(\[(?:\s|,|"(?:[^"\\]|\\.)*")*\])\s*\)/.exec(rest)
    const at = '第 ' + (byId.size + 2) + ' 条声明'
    if (!m) throw Error(at + ' 需要 组件名(["参数"])，请检查括号、引号和逗号')
    const [, id, kind, raw] = m
    if (
      !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(id) ||
      id in Object.prototype ||
      ['null', 'true', 'false', 'root'].includes(id)
    )
      throw Error(at + ' ' + kind + ' 的标识 ' + id + ' 无效，请改用普通名称并同步工作区引用')
    if (byId.has(id) || nodes[kind])
      throw Error(at + ' ' + id + ' / ' + kind + ' 重复，请只保留一份')
    try {
      nodes[kind] = JSON.parse(raw)
    } catch {
      throw Error(at + ' ' + kind + ' 参数须为 JSON 字符串数组')
    }
    byId.set(id, kind)
    ids[kind] = id
    rest = rest.slice(m[0].length).trim()
  }
  const order = refs.map((id) => {
    if (!byId.has(id) || refs.indexOf(id) !== refs.lastIndexOf(id))
      throw Error('Workspace 引用 ' + id + ' 缺失或重复，请逐一对应声明')
    return byId.get(id)!
  })
  for (const id of byId.keys())
    if (!refs.includes(id)) throw Error('Workspace 请引用游离声明 ' + id)
  const title = root[2] ? JSON.parse(root[2]) : undefined
  if (title !== undefined && (!title.trim() || title.length > 60 || /[\r\n]/.test(title)))
    throw Error('标题应为 1 至 60 字单行文字')
  return { order, ids, nodes, title }
}
export function printPage({ order, ids, nodes, title }: Document) {
  return [
    'root = Workspace([' +
      order.map((k) => ids[k]).join(', ') +
      ']' +
      (title ? ', ' + JSON.stringify(title) : '') +
      ')',
    ...order.map((k) => ids[k] + ' = ' + k + '(' + JSON.stringify(nodes[k]) + ')'),
  ].join('\n')
}
export function move(keys: string[], target: string, after?: string) {
  for (const key of after ? [target, after] : [target])
    if (!keys.includes(key)) throw Error('目标不存在 · ' + key + '，请先核对声明')
  keys.splice(keys.indexOf(target), 1)
  keys.splice(after ? keys.indexOf(after) + 1 : 0, 0, target)
}
