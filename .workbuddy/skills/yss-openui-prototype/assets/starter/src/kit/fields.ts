import { type Field, invalid, money, options as fieldOptions, pack, unpack } from './fieldValues'
export type { Field } from './fieldValues'
import { mergeRegistry } from './fieldRegistry.js'
import { presentation, bind, impact, caption } from './fieldLayout'
import { z } from 'zod'
import { block, type Block, type Layout } from './scene'

const label = z.string().trim().min(1)
const choice = z.strictObject({ const: label, title: label })
const base = { 'x-ui': presentation.optional(), type: z.literal('string'), title: label }
const extension = z.union([
  z.strictObject({ ...base, 'x-widget': z.enum(['textarea', 'date', 'money']).optional() }),
  z.strictObject({ ...base, oneOf: z.array(choice) }),
  z.strictObject({
    'x-ui': presentation.optional(),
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
type Sources = Record<string, (parent: string) => readonly string[]>
export type Schema = { sources?: Sources; properties: Record<string, Field>; required: string[] }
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

// Open only explicitly registered slots. Other block validators stay unchanged.
export function fieldBlock(
  render: Block['render'],
  fixed: string[],
  optional: string[] = [],
): Block {
  const spec = block(render, fixed, optional)
  return {
    render,
    optional,
    validate(args) {
      if (new Set(args).size !== args.length) return '字段重复'
      return spec.validate(args.filter((k) => !isExtra(k)))
    },
  }
}

export function applicable(
  schema: Schema,
  key: string,
  values: Values,
  seen = new Set<string>(),
): boolean {
  if (seen.has(key)) return true
  seen.add(key)
  const ui = schema.properties[key]['x-ui']
  const rule = ui?.visibleWhen
  if (rule && (!applicable(schema, rule.field, values, seen) || values[rule.field] !== rule.equals))
    return false
  return !ui?.optionsFrom || applicable(schema, ui.optionsFrom.field, values, seen)
}
export function available(schema: Schema, key: string, values: Values) {
  const field = schema.properties[key],
    rule = field['x-ui']?.optionsFrom
  const options = fieldOptions(field) ?? []
  if (!rule) return options
  const ids = new Set(schema.sources?.[rule.source]?.(values[rule.field] ?? '') ?? [])
  return options.filter((o) => ids.has(o.const))
}

export function createFields(
  baseForm: string,
  slots: { edit: string; list: string; detail: string },
  access: () => boolean,
  seed: Record<string, Field> = {},
  sources: Sources = {},
) {
  if (new Set(Object.values(slots)).size !== 3) throw Error('列表、详情和编辑须分别指定')
  const pinned = JSON.parse(baseForm) as Schema
  const targets = { list: slots.list, detail: slots.detail, editor: slots.edit }
  let registry = mergeRegistry(seed)
  const decode = (raw: string) => JSON.parse(raw) as Schema
  function parse(raw: string) {
    const schema = decode(raw)
    for (const f of Object.values(schema.properties)) f.title = caption(f)
    return { ...schema, sources }
  }
  function remember(raw: string) {
    registry = mergeRegistry(registry, decode(raw).properties)
  }
  function verifyValues(rows: Values[]) {
    if (!access()) throw Error('权限已收回')
    for (const row of rows)
      for (const [key, raw] of Object.entries(row)) {
        if (!isExtra(key)) continue
        if (!Object.hasOwn(registry, key)) throw Error('本机记录字段未登记')
        if (registry[key].items) unpack(raw)
      }
  }
  function bindings(rows: () => Values[]) {
    return {
      registry: () => registry,
      restoreRegistry: (saved: Record<string, unknown>) => {
        const before = registry
        registry = mergeRegistry(registry, z.record(z.string(), extension).parse(saved))
        return () => {
          registry = before
        }
      },
      remember,
      resolve: (nodes: Layout, form: Record<string, unknown>) =>
        bind(nodes, form.properties as Record<string, Field>, targets),
      impact: (prev: Layout, next: Layout, a: string, b: string) =>
        access()
          ? impact(targets, prev, next, decode(a).properties, decode(b).properties, rows())
          : [],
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
    const meanings = new Set(titles)
    for (const [key, value] of Object.entries(properties)) {
      if (Object.hasOwn(pinned.properties, key)) continue
      if (!isExtra(key)) throw Error(key + ' 未开放，请使用 x_ 开头的新字段')
      const parsed = extension.safeParse(value)
      if (!parsed.success)
        throw Error(
          key +
            ' 仅允许可选文本、长文本、日期、金额或本地固定选项，请检查控件、权限、选项和 x-ui 视图',
        )
      const f: Field = parsed.data
      if (!equal(f, value)) throw Error(key + ' 请移除名称或选项标识两端空白')
      if (f['x-ui']?.placeholder && (f.items || f['x-widget'] === 'date'))
        throw Error(key + ' 当前控件不支持占位文案')
      if (meanings.has(f.title)) throw Error(key + ' 字段名称重复，请改名')
      meanings.add(f.title)
      if (titles.has(caption(f))) throw Error(key + ' 显示名称重复，请改名')
      titles.add(caption(f))
      const ids = new Set<string>()
      for (const o of fieldOptions(f) ?? []) {
        if (ids.has(o.const)) throw Error(key + ' 选项标识重复 · ' + o.const)
        ids.add(o.const)
      }
    }
    const editor = bind(nodes, properties as Record<string, Field>, targets)[slots.edit]
    for (const [key, value] of Object.entries(properties)) {
      const f = value as Field,
        ui = f['x-ui']
      if (!ui) continue
      for (const ref of [ui.visibleWhen?.field, ui.optionsFrom?.field, ui.notBefore]) {
        if (!ref) continue
        const parent = properties[ref] as Field
        if (
          !parent ||
          editor.indexOf(ref) < 0 ||
          editor.indexOf(ref) >= editor.indexOf(key) ||
          parent.items ||
          parent.readOnly
        )
          throw Error(key + ' 需引用编辑区中排在前面的可编辑单值字段 ' + ref)
      }
      if (ui.optionsFrom && (!fieldOptions(f) || !Object.hasOwn(sources, ui.optionsFrom.source)))
        throw Error(key + ' 请选择已登记的选项来源')
      if (
        ui.notBefore &&
        (f['x-widget'] !== 'date' || (properties[ui.notBefore] as Field)['x-widget'] !== 'date')
      )
        throw Error(key + ' 只能比较日期字段')
    }
    mergeRegistry(registry, properties as Record<string, Field>)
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
      choices.find((o) => o.const === id)?.title ??
      (fieldOptions(registry[key] ?? field)?.find((o) => o.const === id)?.title ?? id) +
        '（已停用）'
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
    const values = { ...saved, ...draft }
    const errors: Values = {}
    for (const key of nodes[slots.edit]) {
      if (!applicable(schema, key, values)) continue
      const field = schema.properties[key],
        v = draft[key] ?? saved[key] ?? ''
      const issue = invalid(field, v)
      if (field.readOnly || obsolete(field, v, saved[key] ?? '').length)
        errors[key] = '取值不可写，请改选或清空'
      else if (issue) errors[key] = issue
      else {
        const ui = field['x-ui'],
          earlier = ui?.notBefore
        if (v && earlier && applicable(schema, earlier, values) && v < values[earlier])
          errors[key] = '不得早于' + schema.properties[earlier].title
        if (v && ui?.optionsFrom) {
          const ids = new Set(available(schema, key, values).map((o) => o.const))
          const old = field.items ? unpack(saved[key]) : [saved[key]]
          if ((field.items ? unpack(v) : [v]).some((id) => !ids.has(id) && !old.includes(id)))
            errors[key] = '关联选项已变化，请改选或清空'
        }
      }
    }
    return errors
  }
  function patch(schema: Schema, nodes: Layout, draft: Values, saved: Values) {
    const issue = Object.entries(validate(schema, nodes, draft, saved))[0]
    if (issue) throw Error(issue.join(' · '))
    const out: Values = {}
    const values = { ...saved, ...draft }
    for (const k of nodes[slots.edit]) {
      if (!applicable(schema, k, values)) continue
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
    for (const { key, restore } of lost) draft[key] = restore
    for (const k of next[slots.edit]) if (!prev[slots.edit].includes(k)) draft[k] = saved[k] ?? ''
  }
  return {
    verifyValues,
    bindings,
    validate,
    check,
    remember,
    display,
    patch,
    losses,
    reconcile,
    parse,
  }
}
