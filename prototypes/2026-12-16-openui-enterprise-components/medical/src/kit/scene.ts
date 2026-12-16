import { computed, h, ref, shallowRef, nextTick, type VNodeChild } from 'vue'
import { createLibrary, createParser, defineComponent } from '@openuidev/vue-lang'
import { z } from 'zod'

type Block = { render: (args: string[]) => VNodeChild; validate: (args: string[]) => string }
export type Layout = Record<string, string[]>

// One mandatory instance per business slot. Dependencies remain in the host.
export function block(render: Block['render'], required: string[] = [], optional: string[] = []): Block {
  return {
    render,
    validate(args) {
      const missing = required.filter((v) => !args.includes(v))
      const unknown = args.filter((v) => !required.includes(v) && !optional.includes(v))
      if (missing.length) return '缺少必要参数或动作 ' + missing.join('、')
      if (unknown.length) return '未注册参数 ' + unknown.join('、')
      return new Set(args).size !== args.length ? '参数重复' : ''
    },
  }
}

export function createScene(
  initial: string,
  blocks: Record<string, Block>,
  options: {
    waiting?: () => string
    check?: (layout: Layout) => string
    impact?: (prev: Layout, next: Layout) => string
    applied?: (prev: Layout, next: Layout) => void
  } = {},
) {
  const error = ref(''),
    warning = ref(''),
    editing = ref(false),
    draft = ref(initial)
  const page = shallowRef(''),
    layout = shallowRef<Layout>({})
  const entries = Object.entries(blocks)
  const library = createLibrary({
    root: 'Workspace',
    components: [
      defineComponent({
        name: 'Workspace',
        description: '工作区',
        props: z.object({ children: z.array(z.unknown()) }),
        component: (p) =>
          h(
            'div',
            { class: 'workspace' },
            p.props.children.map((node) => p.renderNode(node)),
          ),
      }),
      ...entries.map(([name, spec]) =>
        defineComponent({
          name,
          description: name,
          props: z.object({ args: z.array(z.string()) }),
          component: (p) => h('div', { 'data-block': name }, [spec.render(p.props.args)]),
        }),
      ),
    ],
  })
  const parser = createParser(library.toJSONSchema(), 'Workspace')
  function parse(source: string): Layout {
    // Only accept a flat, complete document of named nodes and literal string arrays.
    const lines = source
      .trim()
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
    const root = lines.shift()?.match(/^root\s*=\s*Workspace\(\[([\w, ]+)\]\)$/)
    if (!root) throw Error('第 1 行需要 root = Workspace([…])')
    const names = root[1].split(',').map((k) => k.trim())
    const ids = new Set<string>(),
      nodes: Layout = Object.create(null)
    lines.forEach((line, i) => {
      const m = line.match(/^(\w+)\s*=\s*(\w+)\((\[.*\])\)$/)
      const at = '第 ' + (i + 2) + ' 条声明'
      if (!m) throw Error(at + ' 格式无效，参数须为字符串数组')
      const [, id, kind, raw] = m
      if (!Object.hasOwn(blocks, kind)) throw Error(at + ' 未注册组件 ' + kind)
      if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(id) || id in Object.prototype) throw Error(at + ' 无效标识')
      if (id === 'root' || ids.has(id) || nodes[kind]) throw Error(at + ' 标识或组件重复')
      let args: string[]
      try {
        args = z.array(z.string()).parse(JSON.parse(raw))
      } catch {
        throw Error(at + ' ' + kind + ' 需要字符串数组')
      }
      const problem = blocks[kind].validate(args)
      if (problem) throw Error(at + ' ' + kind + ' · ' + problem)
      nodes[kind] = args
      ids.add(id)
    })
    if (names.length !== ids.size || new Set(names).size !== ids.size || names.some((n) => !ids.has(n)))
      throw Error('工作区引用缺失、重复或存在未使用的声明')
    for (const [key] of entries) if (!nodes[key]) throw Error('缺少组件 ' + key)
    const issue = options.check?.(nodes)
    if (issue) throw Error(issue)
    const result = parser.parse(source)
    if (
      !result.root ||
      result.meta.incomplete ||
      result.meta.errors?.length ||
      result.meta.unresolved?.length
    )
      throw Error('OpenUI 无法解析完整页面，请检查组件和引用')
    return nodes
  }
  let previous = { source: '', nodes: {} as Layout }
  const busy = ref(false)
  function fail(message: string) {
    error.value = message
    warning.value = ''
    if (page.value === previous.source) {
      previous = { source: '', nodes: {} as Layout }
    }
    page.value = previous.source
    layout.value = previous.nodes
  }
  function edit() {
    draft.value = page.value || initial
    error.value = warning.value = ''
    editing.value = true
  }
  const waiting = computed(() => options.waiting?.() || '')
  async function apply(accept = false) {
    if (busy.value || waiting.value) return
    error.value = ''
    const candidate = draft.value.trim()
    let nodes: Layout
    try {
      nodes = parse(candidate)
    } catch (e) {
      warning.value = ''
      error.value = String((e as Error).message)
      return
    }
    const impact = options.impact?.(layout.value, nodes) || ''
    if (impact && (!accept || impact !== warning.value)) {
      warning.value = impact
      return
    }
    previous = { source: page.value, nodes: layout.value }
    busy.value = true
    page.value = candidate
    layout.value = nodes
    try {
      // Vue Lang 1.3 reports render errors from a post-flush nextTick commit.
      // Let that commit and its recovery updates finish before discarding any inputs.
      await nextTick()
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
      if (!error.value && page.value === candidate) {
        options.applied?.(previous.nodes, nodes)
        warning.value = ''
        editing.value = false
      }
    } catch (e) {
      fail(String(e))
    } finally {
      busy.value = false
    }
  }
  function cancel() {
    editing.value = false
    warning.value = ''
    if (page.value) error.value = ''
  }
  try {
    layout.value = parse(initial)
    page.value = initial
  } catch (e) {
    error.value = String((e as Error).message)
  }
  return { waiting, library, layout, page, error, warning, editing, draft, busy, apply, edit, cancel, fail }
}
export type Scene = ReturnType<typeof createScene>
