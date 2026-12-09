import { shallowRef } from 'vue'
import type { EngineeringRequest } from '@/services/workbench-engineering'

export const profileNames = {
  spec: 'Spec / 产品 Home', backend: 'Java 后端', frontend: 'Vue 前端',
  test: 'Test · 测试与联调', deploy: 'Deploy · 应用部署', maintain: 'Maintain · 运行维护',
}
export type Profile = keyof typeof profileNames
type Scope = 'project' | 'skills'
type Receipt = { profile: Profile; scope: Scope; explicit: string[] }
type Directory = { populated: boolean; receipt?: Receipt; revision: number; protectedPaths: string[] }
type Report = ReturnType<typeof publicReport>
type Change = { path: string; action: string }

export const professionalSkills = {
  test: 'yss-integration-testing', deploy: 'yss-application-deploy', maintain: 'yss-service-maintenance',
}
const sampleDefaults: Record<Profile, string> = {
  spec: 'yss-build-spec', backend: 'yss-backend-testing', frontend: 'yss-frontend-application', ...professionalSkills,
}
export const samples = [
  { id: 'integration', name: '联调验证工程', label: '待接入的联调工程', rootPath: '/demo/integration', operation: 'attach' },
  { id: 'backend', name: '订单后端', label: '已接入的后端工程', rootPath: '/demo/backend', operation: 'skillsList' },
  { id: 'empty', name: '新建专项工程', label: '空目录', rootPath: '/demo/new-project', operation: 'init' },
] as const
const scopeLabels = { project: '项目资料与技能', skills: '技能与必要资源' }
const newDirectory = (populated: boolean): Directory => ({ populated, revision: 0, protectedPaths: [] })
function newFixtures(): Record<string, Directory> {
  return {
    '/demo/integration': newDirectory(true), '/demo/new-project': newDirectory(false),
    '/demo/backend': {
      ...newDirectory(true), receipt: { profile: 'backend', scope: 'skills', explicit: ['retro'] },
      protectedPaths: ['.agents/skills/retro/SKILL.md'],
    },
  }
}
const directories = newFixtures()
const previews = new Map<string, { root: string; revision: number; request: EngineeringRequest }>()
export const jobs = new Map<string, { id: string; title: string; roots: string[]; createdAt: string; result: Report & { message: string } }>()
let sequence = 0
const jobForPreview = new Map<string, string>()
export const stateVersion = shallowRef(0)
export const activePreview = shallowRef('')
export const jobLocations = new Map<string, string>()
export const demoNotice = shallowRef('')
export const bundleDigest = '示例目录'
export const processVersion = '__PREVIEW_CLI_VERSION__'

export class DemoProblem extends Error {
  constructor(message: string, readonly hint: string, readonly status = 409) { super(message) }
}
const opRows = [
  ['doctor', '检查工程'], ['skillsList', '查看技能'], ['skillsEnsure', '安装技能'],
  ['init', '初始化空目录'], ['attach', '接入已有工程'], ['sync', '同步工程'],
  ['scaffoldDdd', '生成 DDD 工程'], ['scaffoldMvc', '生成 MVC 工程'], ['scaffoldFrontend', '生成前端工程'],
  ['recover', '恢复未完成事务'], ['upgrade', '升级 YSS 工具'],
] as const
export const enabledOperations = new Set<string>(['doctor', 'skillsList', 'skillsEnsure', 'init', 'attach', 'sync'])
export function catalog() {
  const root = { name: 'root', label: '工程绝对路径', type: 'path', required: true }
  const profile = { name: 'profile', label: '工程类型', type: 'select', required: true, options: Object.keys(profileNames) }
  const installation = { name: 'installation', label: '安装内容', type: 'select', required: false, options: ['project', 'skills'] }
  const variables = { name: 'variables', label: '项目变量', type: 'object', required: false, options: ['projectName', 'businessDomain', 'teamSize'] }
  const skills = { name: 'skills', label: '技能', type: 'skills', required: true }
  return {
    bundleDigest, processVersion, scaffold: { platforms: [] },
    operations: opRows.map(([id, label]) => ({
      id, label, mutating: !['doctor', 'skillsList'].includes(id),
      fields: id === 'init' || id === 'attach' ? [root, profile, installation, variables]
        : id === 'skillsEnsure' ? [root, skills] : id === 'sync' ? [root, installation, variables] : [root],
    })),
  }
}
function directory(raw: string): Directory {
  const key = raw.trim()
  if (!Object.hasOwn(directories, key)) throw new DemoProblem('此路径没有示例数据。', '在「演示场景」选择目录，或输入 /demo/integration、/demo/backend、/demo/new-project。', 422)
  return directories[key]
}
export function directoryRevision(root: string) {
  void stateVersion.value
  return Object.hasOwn(directories, root.trim()) ? directories[root.trim()].revision : -1
}
function skillsFor(receipt: Receipt) {
  const defaults = [sampleDefaults[receipt.profile]]
  const installed = new Set([...defaults, ...receipt.explicit])
  const available = new Set([...installed, ...Object.values(professionalSkills)])
  return { defaults, installed, available }
}
const skillPath = (name: string) => '.agents/skills/' + name + '/SKILL.md'
function skillChanges(name: string): Change[] {
  const paths = [skillPath(name)]
  if (Object.values(professionalSkills).includes(name)) paths.push('.agents/skills/' + name + '/references/example.md')
  return paths.map(path => ({ path, action: 'create' }))
}
function skillStatus(receipt: Receipt, protectedPaths: string[]) {
  const { installed, available } = skillsFor(receipt)
  return Object.fromEntries([...available].map(name =>
    [name, protectedPaths.includes(skillPath(name)) ? 'modified' : installed.has(name) ? 'installed' : 'not-installed']))
}
export function inspect(root: string) {
  const { receipt, protectedPaths } = directory(root)
  return {
    root: root.trim(), processVersion,
    doctor: { installation: receipt ? { profile: receipt.profile, installation: receipt.scope } : {},
      differences: protectedPaths.map(path => ({ path, action: 'modified' })), transactions: { pending: [] } },
    skills: { installed: receipt ? skillStatus(receipt, protectedPaths) : {}, defaults: receipt ? skillsFor(receipt).defaults : [], explicit: receipt ? [...receipt.explicit] : [] }, tracker: { fields: {} },
  }
}
function plan(request: EngineeringRequest) {
  const { operation } = request
  const root = request.root.trim()
  const target = directory(root)
  const prior = target.receipt
  const warnings: string[] = []
  const changes: Change[] = []
  let next: Receipt | undefined
  let message = ''
  if (!enabledOperations.has(operation)) throw new DemoProblem('此操作超出演示范围。', '请选择接入、初始化、工程检查、查看技能、安装技能或同步工程。', 422)
  if (operation === 'attach' || operation === 'init') {
    if (prior) throw new DemoProblem('该目录已接入 ' + profileNames[prior.profile] + '。', '补装能力请用「安装技能」。原安装身份与用户文件已保留。')
    if (operation === 'init' && target.populated) throw new DemoProblem('初始化需要空目录。', '请选择空目录示例，或使用「接入已有工程」。')
    const profile = request.profile as Profile
    const scope = request.installation as Scope
    if (!Object.hasOwn(profileNames, profile) || !Object.hasOwn(scopeLabels, scope)) throw new DemoProblem('工程类型或安装内容无效。', '重新选择工程类型及安装内容。', 422)
    next = { profile, scope, explicit: [] }
    if (scope === 'project') changes.push({ action: 'create', path: 'AGENTS.md' })
    changes.push(...skillChanges(sampleDefaults[profile]), { action: 'record', path: '.yss/project.json' })
    message = '已接入 ' + profileNames[profile] + '。安装内容为' + scopeLabels[scope] + '。'
  } else if (operation === 'doctor') {
    message = prior ? '已读取工程安装身份与文件差异。' : '目录尚未接入。'
  } else {
    if (!prior) throw new DemoProblem('目录尚未接入。', '请先选择「接入已有工程」或「初始化空目录」。')
    const { available, installed } = skillsFor(prior)
    if (operation === 'skillsEnsure') {
      const names = [...new Set(request.skills)]
      if (!names.length) throw new DemoProblem('请填写技能名。', '先用「查看技能」核对可用目录。', 422)
      const unknown = names.filter(name => !available.has(name))
      if (unknown.length) throw new DemoProblem('目录中没有这些技能：' + unknown.join('、'), '先查看本版本可用技能，再调整输入。本次未安装任何技能。', 422)
      const added = names.filter(name => !installed.has(name))
      const existing = names.filter(name => installed.has(name))
      if (existing.length) warnings.push('已安装：' + existing.join('、') + '。')
      if (added.length) {
        next = { ...prior, explicit: [...prior.explicit, ...added] }
        changes.push(...added.flatMap(skillChanges), { path: '.yss/project.json', action: 'record' })
      }
      message = added.length ? '已补装 ' + added.join('、') + '。原主身份与显式选择已保留。' : '所选技能已安装，本次没有文件变更。'
    } else if (operation === 'sync') {
      const scope = (request.installation ?? prior.scope) as Scope
      if (!Object.hasOwn(scopeLabels, scope)) throw new DemoProblem('安装内容无效。', '请选择目录中的安装内容。', 422)
      if (scope !== prior.scope) {
        next = { ...prior, scope }
        changes.push({ action: scope === 'project' ? 'create' : 'delete', path: 'AGENTS.md' }, { action: 'record', path: '.yss/project.json' })
        message = '安装范围已更新为' + scopeLabels[scope] + '，原主身份与显式选择已保留。'
      } else {
        message = '示例受管内容已是当前版本，已保留本地定制。'
      }
      warnings.push('保留原主身份与显式技能。')
    } else {
      message = '已读取当前工程可用及已安装的示例技能。'
    }
  }
  const collision = changes.find(change => target.protectedPaths.includes(change.path))
  if (collision) throw new DemoProblem('目标文件存在本地定制：' + collision.path, '先核对并保留本地内容，再重新预览。本次没有文件写入。')
  const receipt = next ?? prior
  const report = {
    root, profile: receipt?.profile, installation: receipt?.scope, changes, warnings, message, variables: request.variables,
    defaultSkills: receipt ? skillsFor(receipt).defaults : [], explicitSkills: receipt ? [...receipt.explicit] : [],
    preserved: [...target.protectedPaths], installed: operation === 'skillsList' && prior ? skillStatus(prior, target.protectedPaths) : {},
  }
  return { ...report, next }
}
function publicReport({ next, ...report }: ReturnType<typeof plan>) { return report }
export function prepare(request: EngineeringRequest) {
  activePreview.value = ''
  const report = publicReport(plan(request))
  const id = 'preview-' + ++sequence
  previews.set(id, { root: report.root, revision: directory(report.root).revision, request: structuredClone(request) })
  activePreview.value = id
  return { id, request, report, fingerprint: id, bundleDigest, createdAt: new Date().toISOString() }
}
export function isCurrent(id: string) {
  void stateVersion.value
  const preview = previews.get(id)
  return !!preview && directory(preview.root).revision === preview.revision
}
export function execute(id: string) {
  const known = jobForPreview.get(id)
  if (known) return jobs.get(known)!
  const preview = previews.get(id)
  if (!preview || !isCurrent(id)) throw new DemoProblem('工程状态已变化。', '请重新查看执行内容，核对同一目录的最新身份与文件。')
  const target = directory(preview.root)
  const result = plan(preview.request)
  if (result.next) {
    target.receipt = result.next
    target.populated = true
    target.revision++
  }
  const jobId = (++sequence).toString(16).padStart(32, '0')
  const job = { id: jobId, title: preview.request.operation + ' · ' + id, roots: [preview.root],
    result: publicReport(result), createdAt: new Date().toISOString() }
  jobs.set(jobId, job)
  jobForPreview.set(id, jobId)
  stateVersion.value++
  return job
}
export function concurrentChange(kind: 'attach' | 'file') {
  const preview = previews.get(activePreview.value)
  if (!preview || !isCurrent(activePreview.value)) return
  const target = directory(preview.root)
  if (kind === 'attach') {
    if (target.receipt) return
    target.receipt = { profile: 'frontend', scope: 'skills', explicit: [] }
    target.populated = true
    demoNotice.value = '另一会话已将该示例目录接入 Vue 前端。'
  } else {
    const effective = plan(preview.request)
    const path = effective.changes.find(change => change.action === 'create')?.path
    if (!path || target.protectedPaths.includes(path)) return
    target.populated = true
    target.protectedPaths.push(path)
    demoNotice.value = '另一会话已修改 ' + path + '。'
  }
  target.revision++
  stateVersion.value++
}
export function availableChanges() {
  const preview = previews.get(activePreview.value)
  if (!preview || !isCurrent(activePreview.value)) return { attach: false, file: false }
  return { attach: !directory(preview.root).receipt, file: plan(preview.request).changes.some(row => row.action === 'create') }
}
export function resetFixtures() {
  Object.assign(directories, newFixtures())
  previews.clear()
  jobs.clear()
  jobForPreview.clear()
  sequence = 0
  activePreview.value = ''
  jobLocations.clear()
  demoNotice.value = ''
  stateVersion.value++
}
