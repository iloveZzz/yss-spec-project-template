import { z } from 'zod'
import { move } from './kit/document'
import type { Change } from './kit/revision'
import type { Layout } from './kit/scene'
const text = { type: z.literal('string') }
const phone = { type: 'string', title: '联系电话' }
const schema = z.strictObject({
  type: z.literal('object'),
  required: z.tuple([z.literal('name')]),
  properties: z.strictObject({
    name: z.strictObject({
      ...text,
      title: z.literal('联系人姓名'),
      maxLength: z.literal(100),
      minLength: z.literal(1).optional(),
    }),
    note: z.strictObject({ ...text, title: z.literal('备注'), 'x-widget': z.literal('textarea') }),
    type: z.strictObject({ ...text, title: z.literal('联系人类型'), readOnly: z.literal(true) }),
    owner: z.strictObject({ ...text, title: z.literal('跟进人'), readOnly: z.literal(true) }),
    phone: z.strictObject({ ...text, title: z.literal(phone.title) }).optional(),
  }),
})
export const fields = ['name', 'phone', 'note']
export function groups(args: string[]) {
  const groups: string[][] = [[]]
  for (const key of args) {
    if (key === 'group') groups.push([])
    if (fields.includes(key)) groups.at(-1)!.push(key)
  }
  return groups
}
export function check({ ContactForm: a, BusinessList: b }: Layout, form: unknown) {
  const parsed = schema.safeParse(form)
  if (!parsed.success)
    throw Error(
      '联系人表单 ' +
        parsed.error.issues.map((i) => i.path.join('.') + ' ' + i.message).join('、') +
        '。仅支持已注册文本，类型与跟进人必须只读，请恢复字段含义',
    )
  if (a.includes('drawer') === a.includes('dialog') || a.includes('single') === a.includes('double'))
    throw Error('ContactForm 请选择一种容器和一种列数')
  if (groups(a).some((g) => !g.length)) throw Error('ContactForm 分组不能为空，请调整 group 位置')
  if (b.at(-1) !== 'detail' || a.indexOf('save') > a.indexOf('cancel'))
    throw Error('请将 BusinessList 的 detail 放在末尾，保留 ContactForm 的 save、cancel 绑定顺序')
  if (
    !!parsed.data.properties.phone !== b.includes('phone') ||
    (a.includes('phone') && !b.includes('phone'))
  )
    throw Error('请同步表单定义和 BusinessList 的 phone 字段')
}
function hide(key: string): Change {
  return ({ nodes }) => {
    nodes.ContactForm = nodes.ContactForm.filter((k) => k !== key)
    if (groups(nodes.ContactForm).some((g) => !g.length))
      nodes.ContactForm = nodes.ContactForm.filter((k) => k !== 'group')
  }
}
export const changes: Record<string, Change> = {
  改为抽屉: ({ nodes }) => {
    nodes.ContactForm = nodes.ContactForm.map((k) => (k === 'dialog' ? 'drawer' : k))
  },
  改为弹窗: ({ nodes }) => {
    nodes.ContactForm = nodes.ContactForm.map((k) => (k === 'drawer' ? 'dialog' : k))
  },
  添加联系电话: ({ nodes }, form) => {
    form.properties.phone = phone
    const a = nodes.ContactForm,
      b = nodes.BusinessList
    if (!a.includes('phone')) a.splice(a.indexOf('name') + 1, 0, 'phone')
    if (!b.includes('phone')) b.splice(b.indexOf('note') + 1, 0, 'phone')
  },
  双列排布: ({ nodes }) => {
    nodes.ContactForm = nodes.ContactForm.map((k) => (k === 'single' ? 'double' : k))
  },
  备注独立分组: ({ nodes }) => {
    const a = nodes.ContactForm.filter((k) => k !== 'group')
    if (!a.includes('note')) throw Error('目标不存在 · 备注')
    move(a, 'note', a.filter((k) => fields.includes(k) && k !== 'note').at(-1))
    a.splice(a.indexOf('note'), 0, 'group')
    nodes.ContactForm = a
  },
  电话列移至姓名后: ({ nodes }) => move(nodes.BusinessList, 'phone', 'name'),
  筛选区后移: ({ order }) => move(order, 'FilterBar', 'ActionBar'),
  移除备注: hide('note'),
  移除电话控件: hide('phone'),
}
