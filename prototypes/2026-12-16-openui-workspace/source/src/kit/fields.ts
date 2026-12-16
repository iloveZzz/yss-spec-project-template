import {
  type Field,
  invalid,
  widget,
  money,
  options as fieldOptions,
  pack,
  unpack,
} from './fieldValues'
export type { Field } from './fieldValues'
import { z } from 'zod'
import { block, type Block, type Layout } from './scene'

const label = z.string().trim().min(1)
const choice = z.strictObject({ const: label, title: label })
const base = { type: z.literal('string'), title: label }
const extension = z.union([
  z.strictObject({ ...base, 'x-widget': z.enum(['textarea', 'date', 'money']).optional() }),
  z.strictObject({ ...base, oneOf: z.array(choice) }),
  z.strictObject({
    type: z.literal('array'),
    title: label,
    uniqueItems: z.literal(true),
    items: z.strictObject({ type: z.literal('string'), oneOf: z.array(choice) }),
  }),
])
const shape = z.strictObject({
  type: z.literal('object'),
  required: z.array(z.string()),
  properties: z.record(z.string(), z.unknown()),
})
type Schema = { properties: Record<string, Field>; required: string[] }
type Values = Record<string, string>
const isExtra = (k: string) => /^x_[a-zA-Z][a-zA-Z0-9_]*$/.test(k)
function stable(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(stable)
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.entries(v)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, val]) => [k, stable(val)]),
    )
  return v
}
const equal = (a: unknown, b: unknown) => JSON.stringify(stable(a)) === JSON.stringify(stable(b))
const identity = (field: Field) => JSON.stringify([field.title, widget(field)])
// Open only explicitly registered slots. Other block validators stay unchanged.
export function fieldBlock(
  render: Block['render'],
  fixed: string[],
  optional: string[] = [],
): Block {
  const spec = block(render, fixed, optional)
  return {
    render,
    validate(args) {
      if (new Set(args).size !== args.length) return '字段重复'
      return spec.validate(args.filter((k) => !isExtra(k)))
    },
  }
}

export function createFields(
  baseForm: string,
  slots: { edit: string; list: string; detail: string },
  access: () => boolean,
) {
  if (new Set(Object.values(slots)).size !== 3) throw Error('列表、详情和编辑须分别指定')
  const pinned = JSON.parse(baseForm) as Schema
  const meanings = new Map<string, string>()
  const labels = new Map<string, Map<string, string>>()
  const parse = (raw: string) => JSON.parse(raw) as Schema
  function remember(raw: string) {
    for (const [key, f] of Object.entries(parse(raw).properties)) {
      meanings.set(key, identity(f))
      const known = labels.get(key) ?? new Map<string, string>()
      for (const o of fieldOptions(f) ?? []) known.set(o.const, o.title)
      labels.set(key, known)
    }
  }
  function check(nodes: Layout, input: unknown) {
    if (!access()) throw Error('查看权限已收回')
    const result = shape.safeParse(input)
    if (!result.success) throw Error('表单根定义无效，请仅保留 type、properties 和 required')
    const { properties, required } = result.data
    if (!equal(required, pinned.required)) throw Error('required 必填规则受保护，请还原')
    for (const [key, f] of Object.entries(pinned.properties)) {
      if (!equal(properties[key], f))
        throw Error(key + ' · ' + f.title + ' 的定义或只读权限受保护，请还原')
    }
    const titles = new Set(Object.values(pinned.properties).map((f) => f.title))
    for (const [key, value] of Object.entries(properties)) {
      if (Object.hasOwn(pinned.properties, key)) continue
      if (!isExtra(key)) throw Error(key + ' 未开放，请使用 x_ 开头的新字段')
      const parsed = extension.safeParse(value)
      if (!parsed.success)
        throw Error(
          key + ' 仅允许可选文本、长文本、日期、金额或本地固定选项，请检查控件、权限与选项',
        )
      const f = parsed.data
      if (!equal(f, value)) throw Error(key + ' 请移除名称或选项标识两端空白')
      if (titles.has(f.title)) throw Error(key + ' 字段名称重复，请改名')
      titles.add(f.title)
      if (meanings.has(key) && meanings.get(key) !== identity(f))
        throw Error(key + ' 字段含义或类型已改变，请换用新标识')
      const options = new Set<string>()
      for (const o of fieldOptions(f) ?? []) {
        if (options.has(o.const)) throw Error(key + ' 选项标识重复 · ' + o.const)
        options.add(o.const)
        const prior = labels.get(key)?.get(o.const)
        if (prior && prior !== o.title)
          throw Error(key + ' 选项 ' + o.const + ' 已用于「' + prior + '」，请用新标识')
      }
    }
    for (const slot of Object.values(slots))
      for (const key of nodes[slot]) {
        if (!Object.hasOwn(properties, key))
          throw Error(slot + ' 引用了未定义字段 ' + key + '，请补充表单定义')
        if (slot === slots.edit && (properties[key] as Field).readOnly)
          throw Error(key + ' 只读，不能编辑')
      }
  }
  function display(schema: Schema, key: string, value = '') {
    if (!access() || !value) return ''
    const field = schema.properties[key]
    if (field['x-widget'] === 'money' && !invalid(field, value)) return money(value)
    const choices = fieldOptions(field)
    if (!choices) return value
    const labelFor = (id: string) =>
      choices.find((o) => o.const === id)?.title ?? (labels.get(key)?.get(id) ?? id) + '（已停用）'
    return field.items ? unpack(value).map(labelFor).join('、') : labelFor(value)
  }
  function obsolete(f: Field, value: string, prior: string) {
    const choices = fieldOptions(f)
    if (!choices || !value) return []
    const previous = f.items ? unpack(prior) : [prior]
    return (f.items ? unpack(value) : [value]).filter(
      (k) => !previous.includes(k) && !choices.some((o) => o.const === k),
    )
  }
  function validate(schema: Schema, nodes: Layout, draft: Values, saved: Values) {
    if (!access()) throw Error('权限已收回')
    const errors: Values = {}
    for (const key of nodes[slots.edit]) {
      const field = schema.properties[key],
        v = draft[key] ?? saved[key] ?? ''
      const issue = invalid(field, v)
      if (field.readOnly || obsolete(field, v, saved[key] ?? '').length)
        errors[key] = '取值不可写，请改选或清空'
      else if (issue) errors[key] = issue
    }
    return errors
  }
  function patch(schema: Schema, nodes: Layout, draft: Values, saved: Values) {
    const issue = Object.entries(validate(schema, nodes, draft, saved))[0]
    if (issue) throw Error(issue.join(' · '))
    const out: Values = {}
    for (const k of nodes[slots.edit]) {
      const v = draft[k] ?? saved[k] ?? ''
      out[k] = schema.properties[k]['x-widget'] === 'money' ? money(v) : v
    }
    return out
  }
  function losses(
    prev: Layout,
    next: Layout,
    oldRaw: string,
    newRaw: string,
    object: string,
    draft: Values,
    saved: Values,
  ) {
    const old = parse(oldRaw),
      schema = parse(newRaw)
    if (!access()) return []
    return prev[slots.edit].flatMap((k) => {
      const v = draft[k] ?? '',
        prior = saved[k] ?? ''
      const removed = !next[slots.edit].includes(k)
      const expired = removed ? [] : obsolete(schema.properties[k], v, prior)
      if (v === prior || (!removed && !expired.length)) return []
      const partial = !removed && !!schema.properties[k].items
      const restore = partial ? pack(unpack(v).filter((id) => !expired.includes(id))) : prior
      return [
        {
          object,
          field:
            old.properties[k].title +
            (removed ? '（控件移除）' : '（新选择失效，请先改选、清空或放弃此项）'),
          value: display(old, k, partial ? pack(expired) : v),
          restore,
          key: k,
          raw: v,
        },
      ]
    })
  }
  function reconcile(
    prev: Layout,
    next: Layout,
    oldRaw: string,
    newRaw: string,
    draft: Values,
    saved: Values,
  ) {
    const lost = losses(prev, next, oldRaw, newRaw, '', draft, saved)
    remember(newRaw)
    for (const { key, restore } of lost) draft[key] = restore
    for (const k of next[slots.edit]) if (!prev[slots.edit].includes(k)) draft[k] = saved[k] ?? ''
  }
  return { validate, check, remember, display, patch, losses, reconcile, parse }
}
