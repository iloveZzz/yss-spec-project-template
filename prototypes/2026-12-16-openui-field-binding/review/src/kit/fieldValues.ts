import type { Presentation } from './fieldLayout'
export type Option = { const: string; title: string }
export type Field = {
  'x-ui'?: Presentation
  type: string
  title: string
  'x-widget'?: string
  oneOf?: Option[]
  items?: { type: string; oneOf: Option[] }
  readOnly?: boolean
}
export function widget(f: Field) {
  return f.items
    ? '多选'
    : f.oneOf
      ? '固定单选'
      : (({ textarea: '长文本', money: '金额', date: '日期' } as Record<string, string>)[
          f['x-widget'] ?? ''
        ] ?? '短文本')
}
// The existing mock record boundary stores strings. Keep arbitrary option ids lossless.
export function unpack(raw = ''): string[] {
  if (!raw) return []
  const a: unknown = JSON.parse(raw)
  if (!Array.isArray(a) || !a.every((x) => typeof x === 'string') || new Set(a).size !== a.length)
    throw Error('多选值应为不重复的选项标识')
  return a
}
export function pack(items: string[]) {
  return items.length ? JSON.stringify(items) : ''
}
export const options = (f: Field) => f.items?.oneOf ?? f.oneOf
export function money(value: string) {
  if (!value) return ''
  const [whole, fraction = ''] = value.split('.')
  return whole.replace(/^0+(?=\d)/, '') + '.' + fraction.padEnd(2, '0')
}
export function invalid(f: Field, value: string) {
  if (!value) return ''
  if (f['x-widget'] === 'money' && !/^\d+(?:\.\d{1,2})?$/.test(value))
    return '请输入非负金额，最多两位小数'
  if (f['x-widget'] === 'date') {
    const date = new Date(value + 'T00:00:00Z')
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      value.startsWith('0000') ||
      isNaN(date.valueOf()) ||
      date.toISOString().slice(0, 10) !== value
    )
      return '请选择有效日期'
  }
  return ''
}
