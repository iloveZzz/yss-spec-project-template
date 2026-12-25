import { z } from 'zod'
import type { Layout } from './scene'
import { options, unpack, type Field } from './fieldValues'

const view = z.enum(['list', 'detail', 'editor'])
const text = z.string().trim().min(1)
export const presentation = z.strictObject({
  label: text.optional(),
  placeholder: text.optional(),
  views: z
    .array(view)
    .refine((v) => new Set(v).size === v.length)
    .optional(),
  after: text.optional(),
  visibleWhen: z.strictObject({ field: text, equals: text }).optional(),
  optionsFrom: z.strictObject({ source: text, field: text }).optional(),
  notBefore: text.optional(),
})
export type Presentation = z.infer<typeof presentation>
type View = z.infer<typeof view>
type Slots = Record<View, string>
const names = { list: '列表', detail: '详情', editor: '新增与编辑' }
const views = Object.keys(names) as View[]
type Properties = Record<string, Field>
export const caption = (f: Field) => f['x-ui']?.label ?? f.title

// Legacy .oui positions are preserved unless explicitly overridden by this field.
export function bind(nodes: Layout, properties: Properties, slots: Slots): Layout {
  const next = { ...nodes }
  const keys = Object.keys(properties)
    .filter((k) => k.startsWith('x_'))
    .sort()
  for (const v of views) {
    const slot = slots[v]
    const order = [...nodes[slot]]
    const children = new Map<string, string[]>()
    const moved = new Set<string>()
    for (const k of keys) {
      const ui = properties[k]['x-ui']
      if (!ui || (!ui.views && !ui.after)) continue
      if (ui.views && !ui.views.includes(v)) {
        moved.add(k)
        continue
      }
      if (!ui.after) {
        if (!order.includes(k)) order.push(k)
        continue
      }
      moved.add(k)
      children.set(ui.after, [...(children.get(ui.after) ?? []), k])
    }
    const result: string[] = []
    function append(key: string) {
      result.push(key)
      for (const child of children.get(key) ?? []) append(child)
    }
    for (const k of order) if (!moved.has(k)) append(k)
    for (const [anchor, items] of children)
      if (!result.includes(anchor))
        throw Error(
          names[v] + ' · ' + items.join('、') + ' 的位置引用 ' + anchor + ' 不存在或形成循环',
        )
    next[slot] = result
  }
  return next
}

export function impact(
  slots: Slots,
  prev: Layout,
  next: Layout,
  a: Properties,
  b: Properties,
  rows: Record<string, string>[],
) {
  const messages: string[] = []
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!k.startsWith('x_')) continue
    const old = a[k],
      field = b[k]
    const before = views.filter((v) => prev[slots[v]].includes(k))
    const after = views.filter((v) => next[slots[v]].includes(k))
    if (JSON.stringify(old) === JSON.stringify(field) && before.join() === after.join()) continue
    const label = caption(field ?? old)
    const missing = views.filter((v) => !after.includes(v))
    if (field && missing.length)
      messages.push(
        label +
          ' · ' +
          (field['x-ui']?.views ? '按声明隐藏' : '请核对未绑定区域') +
          ' · ' +
          missing.map((v) => names[v]).join('、'),
      )
    if (!old) continue
    const data = rows.filter((r) => !!r[k])
    if (before.some((v) => !after.includes(v)) || !field)
      messages.push(label + ' · 已存非空 ' + data.length + ' 条，隐藏或移除控件不删除保存值')
    if (!field) continue
    const active = new Set(options(field)?.map((o) => o.const))
    for (const o of options(old) ?? []) {
      if (active.has(o.const)) continue
      const count = data.filter((r) =>
        old.items ? unpack(r[k]).includes(o.const) : r[k] === o.const,
      ).length
      messages.push(
        label + ' · 停用「' + o.title + '」影响 ' + count + ' 条已存记录，历史值保留，不能新选',
      )
    }
  }
  return messages
}
