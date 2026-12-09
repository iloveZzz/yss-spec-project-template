import { ref } from 'vue'
import { botProfiles, limitBotPermission, type Assistant, type AssistantSettings, type BotOptions, type BotProfile, type BotRound,
  type BotSetupGuideView, type BotSetupProposal, type SetupOperation, type BotConversationView } from '@/services/workbench-bots'
import { DemoProblem, professionalSkills, samples } from './engineeringDemo'

type Specialist = 'test' | 'deploy'
type TaskBasis = 'authorized' | 'inspect'
type Request = Record<string, unknown>
type Member = { bot: Assistant; options: BotOptions; present: Set<string>; chat: BotConversationView }
const members = new Map<string, Member>()
const bases = new Map<string, TaskBasis>()
const receipts = new Map<string, string>()
const messages = new Map<string, string>()
const now = () => new Date().toISOString()
const host = { host: 'pi' as const, model: null }
let sequence = 0
let catalogVersion = 1
const key = (prefix: string) => prefix + '-' + ++sequence
export const skillRevision = ref(0)
export const botRevision = ref(0)

function problem(message: string): never {
  throw new DemoProblem(message, '回到助手或演示场景，核对本次选择。', 422)
}
export function specialist(profile?: BotProfile): Specialist | undefined {
  if (profile === 'test' || profile === 'deploy') return profile
}
function byChat(id: string) {
  return Array.from(members.values()).find(member => member.chat.conversation.id === id)
}
function checkout(projectId: string) {
  const project = samples.find(project => project.id === projectId)
  if (!project) problem('找不到该示例工程。')
  return { projectId, name: project.name, path: project.rootPath, branch: 'main', head: 'sample01',
    digest: 'demo-' + projectId, identity: 'demo-' + projectId }
}
export function botScenario(id: string) {
  void botRevision.value
  const member = byChat(id)
  const role = specialist(member?.bot.settings.profile)
  if (member && role) return { role, present: member.present.has(professionalSkills[role]), basis: bases.get(id) ?? 'inspect',
    integration: member.chat.conversation.checkout?.projectId === 'integration' }
}
export function changeSkillSource(id: string) {
  const member = byChat(id)
  const scenario = botScenario(id)
  if (!member || !scenario) return
  const name = professionalSkills[scenario.role]
  if (scenario.present) member.present.delete(name)
  else member.present.add(name)
  skillRevision.value++
  botRevision.value++
}
export function changeTaskBasis(id: string, basis: TaskBasis) {
  if (!botScenario(id)?.integration) return
  bases.set(id, basis)
  botRevision.value++
}
function skillRows(member: Member) {
  const role = specialist(member.bot.settings.profile)
  return [...member.present].map(name => {
    const id = 'workspace:' + name
    return { id, name, description: name === 'yss-write-docs' ? '示例工作区中的文档写作方法' : '该助手工作区已发现的专项方法',
      source: '助手工作区', projectId: null, available: true, reason: null, fingerprint: 'sample01-' + name,
      enabled: member.options.skills[id]?.enabled ?? (!!role && professionalSkills[role] === name) }
  })
}
export function skillStatus(id: string) {
  void skillRevision.value
  void botRevision.value
  const member = members.get(id)
  const role = specialist(member?.bot.settings.profile)
  if (!member || !role) return ''
  const name = role === 'test' ? '测试' : '部署'
  const skill = skillRows(member).find(row => row.name === professionalSkills[role])
  if (!skill) return '缺少' + name + '本职技能。可在助手设置的「技能」核对允许的来源。'
  return name + '本职技能' + (skill.enabled ? '已启用' : '已关闭') + ' · ' + skill.name
}
function createAssistant(settings: AssistantSettings, permission: BotOptions['permission']) {
  const name = settings.name.trim()
  if (!name || !Object.hasOwn(botProfiles, settings.profile)) problem('请填写名称并选择可用角色。')
  const id = key('assistant')
  const chatId = key('chat')
  const bot: Assistant = { id, folderId: null, archived: false, version: 1, settings: { ...settings, name } }
  const options: BotOptions = { revision: 1, permission, includeGlobalSkills: false, memoryEnabled: true, memories: [], folders: {}, skills: {} }
  const chat: BotConversationView = { conversation: { id: chatId, ownerId: id, title: '默认话题', version: 1, archived: false,
    createdAt: now(), runtime: null, checkout: null, grant: null, draft: { version: 1, text: '', assistantId: null, needsRecipient: false } }, rounds: [] }
  const member = { bot, options, chat, present: new Set(['yss-write-docs']) }
  members.set(id, member)
  catalogVersion++
  botRevision.value++
  return member
}
function catalogCommand(body: Request, projects: unknown[]) {
  if (!body.action) return { catalog: { version: catalogVersion, assistants: [...members.values()].map(m => m.bot), folders: [], channels: [] },
    conversations: [...members.values()].map(m => m.chat.conversation), projects }
  if (body.action === 'saveDraft') {
    const chat = byChat(String(body.id))?.chat
    if (!chat) problem('找不到示例话题。')
    chat.conversation.draft = { ...chat.conversation.draft, text: String(body.text ?? ''), version: chat.conversation.draft.version + 1,
      assistantId: typeof body.assistantId === 'string' ? body.assistantId : null }
    return chat
  }
  if (body.action === 'setRunSettings') {
    const member = byChat(String(body.id))
    if (!member) problem('找不到本次话题。')
    const chat = member.chat.conversation
    const next = body.projectId ? checkout(String(body.projectId)) : null
    if (next && next.identity !== body.checkout) problem('请重新核对示例工程。')
    if (member.chat.rounds.length && (chat.checkout?.projectId ?? null) !== (next?.projectId ?? null)) problem('切换工程需新建话题。')
    chat.checkout = next
    chat.permission = next ? limitBotPermission(body.permission, member.options.permission) : null
    chat.version++
    bases.delete(chat.id)
    botRevision.value++
    return member.chat
  }
  const member = members.get(String(body.id))
  if (!member) problem('此操作超出助手角色演示范围。')
  if (body.action === 'saveAssistant') {
    const settings = body.settings as AssistantSettings
    if (!settings.name.trim() || !Object.hasOwn(botProfiles, settings.profile)) problem('请填写名称并选择可用角色。')
    if (settings.profile !== member.bot.settings.profile) bases.delete(member.chat.conversation.id)
    member.bot.settings = { ...settings, instruction: body.preserveInstruction ? member.bot.settings.instruction : settings.instruction }
  } else if (body.action === 'saveAssistantInstruction') member.bot.settings.instruction = String(body.instruction ?? '')
  else problem('此配置不在角色演示范围内。')
  member.bot.version++
  catalogVersion++
  botRevision.value++
  return { selectedId: null }
}

function emptyGuide(): BotSetupGuideView {
  const available = { available: true, message: null, model: null }
  return { session: { id: 'guide', status: 'idle', runtime: host, draft: '', activeJobId: null, roundIds: [], createdAt: now(), updatedAt: now() },
    rounds: [], receipts: [], structuredInputs: [], proposals: [], hostAvailability: { pi: available, dsh: available }, anyHostReady: true }
}
let guide = emptyGuide()
function requestProposal(prompt: string) {
  const createMatch = /^创建(?:一个)?(测试|部署)助手[。！!]?$/u.exec(prompt.trim())
  const editMatch = /^把(.+?)改(?:为|成)(测试|部署)助手[。！!]?$/u.exec(prompt.trim())
  if (!createMatch && !editMatch) problem('示例可输入「创建测试助手」「创建部署助手」或「把助手名称改为部署助手」。')
  const role = (createMatch?.[1] ?? editMatch?.[2]) === '测试' ? 'test' : 'deploy'
  const update = !!editMatch
  const match = [...members.values()].filter(m => m.bot.settings.name === editMatch?.[1])
  if (update && match.length !== 1) problem('请在修改请求中指定一个可区分的已有助手名称。')
  const name = role === 'test' ? '测试助手' : '部署助手'
  const op: SetupOperation = update ? { kind: 'update_assistant', assistantId: match[0].bot.id, profile: role }
    : { kind: 'create_assistant', name, profile: role }
  const jobId = key('guide-round')
  const timestamp = now()
  const risk = update ? ['更换已有助手的默认职责。'] : []
  guide.rounds.push({ id: jobId, status: 'completed', prompt, reply: '已生成角色配置提案，可核对后应用。', host: '示例宿主', error: null, createdAt: timestamp, updatedAt: timestamp })
  guide.proposals.push({ id: key('proposal'), jobId, conversationId: 'guide', sessionKind: 'setup_guide', status: 'pending',
    summary: update ? '将' + match[0].bot.settings.name + '改为' + name : '创建' + name, operations: [op],
    targetRevisions: update ? { [match[0].bot.id]: match[0].bot.version } : {}, requiresRiskAck: update, riskWarnings: risk,
    advisoryNotes: [], inFlightNotice: null, staleReasons: [], staleUnrecoverable: false, appliedIdempotencyKey: null, appliedAt: null,
    appliedEntities: [], requireNewChatHint: false, dismissFeedback: null, dismissedAt: null, receiptId: null, receiptSyncState: 'none',
    createdAt: timestamp, updatedAt: timestamp })
  guide.session.draft = ''
  return { session: guide.session, jobId }
}
function applyProposal(p: BotSetupProposal, body: Request) {
  if (p.status === 'applied' && p.appliedIdempotencyKey === body.idempotencyKey) return { proposal: p, appliedEntities: p.appliedEntities, idempotentReplay: true }
  const ops = (body.operationsOverride ?? p.operations) as SetupOperation[]
  if (p.status !== 'pending' || ops.length !== 1) problem('此示例提案已处理或不含可采用的角色配置。')
  const op = ops[0]
  if (op.kind !== 'create_assistant' && op.kind !== 'update_assistant') problem('只支持助手角色提案。')
  if (op.profile && !Object.hasOwn(botProfiles, op.profile)) problem('请核对提案角色。')
  let member: Member
  if (op.kind === 'create_assistant') {
    member = createAssistant({ name: op.name, profile: op.profile ?? 'custom', title: op.title ?? '', instruction: op.instruction ?? '', runtime: host }, op.permission ?? 'readOnly')
  } else {
    const existing = members.get(op.assistantId)
    if (!existing || p.targetRevisions[op.assistantId] !== existing.bot.version) problem('助手配置已变化，请重新生成提案。')
    if (!body.riskAcknowledged) problem('请先核对角色变更。')
    member = existing
    const settings = member.bot.settings
    catalogCommand({ action: 'saveAssistant', id: member.bot.id, settings: { ...settings, profile: op.profile ?? settings.profile,
      name: op.name ?? settings.name, title: op.title ?? settings.title, instruction: op.instruction ?? settings.instruction } }, [])
    if (op.permission) member.options.permission = op.permission
  }
  p.status = 'applied'
  p.operations = ops
  p.appliedAt = now()
  p.appliedIdempotencyKey = String(body.idempotencyKey)
  p.appliedEntities = [{ opIndex: 0, kind: 'assistant', action: op.kind === 'create_assistant' ? 'created' : 'updated',
    id: member.bot.id, name: member.bot.settings.name, conversationId: member.chat.conversation.id }]
  return { proposal: p, appliedEntities: p.appliedEntities, requireNewChatHint: op.kind === 'update_assistant' }
}

function runSample(member: Member, body: Request) {
  const chat = member.chat.conversation
  const profile = specialist(member.bot.settings.profile)
  const prompt = String(body.prompt ?? '')
  if (!profile || prompt.trim() !== (profile === 'test' ? '验证订单重试' : '发布候选 A 到联调环境')) {
    problem('测试助手示例任务为「验证订单重试」，部署助手示例任务为「发布候选 A 到联调环境」。')
  }
  const prior = member.chat.rounds.find(job => job.requestId === body.requestId)
  if (prior) return prior
  const granted = bases.get(chat.id) === 'authorized' && chat.checkout?.projectId === 'integration'
  const settings = member.bot.settings
  const skills = skillRows(member).filter(s => s.enabled).map(s => s.name)
  const timestamp = now()
  const job: BotRound = { id: key('round'), title: prompt, kind: 'bot', status: 'succeeded', requestId: String(body.requestId),
    createdAt: timestamp, updatedAt: timestamp, roots: chat.checkout ? [chat.checkout.path] : [], result: null, error: null,
    bot: { conversationId: chat.id, assistantId: member.bot.id, assistantName: settings.name, assistantProfile: settings.profile, prompt,
      draftVersion: chat.draft.version, grantId: null, runtime: settings.runtime, checkout: chat.checkout, edit: false,
      effectiveSettings: { profileInstruction: botProfiles[settings.profile].description, assistantInstruction: settings.instruction, channelInstruction: null, skills } } }
  const method = skills.includes(professionalSkills[profile]) ? '已启用的本职技能及项目' : '项目'
  const reply = !chat.checkout || chat.checkout.projectId !== 'integration' ? '当前话题未绑定示例联调工程，执行条件尚未核实，本次没有运行该任务。'
    : !granted ? '本次仅授权核对。' + (profile === 'test' ? '已找到订单重试用例，尚未运行，请核对联调环境的用例执行授权。'
    : '已找到候选 A 和既有发布通道，尚未发布；需核对联调环境的部署授权。')
    : profile === 'test' ? '联调环境 · 前端 F12、后端 B7。按' + method + '用例 ORD-07 运行成功响应丢失后的重试。预期 1 条订单，实际查到 2 条。该用例失败，交给订单实现仓修复并按 ORD-07 复验。'
    : '联调环境 · 按' + method + '手册 REL-03 使用既有流水线 #42 发布候选 A。回读 2/2 实例运行版本 A，订单查询冒烟返回预期记录。'
  messages.set(job.id, '示例结果 · ' + reply)
  member.chat.rounds.push(job)
  chat.draft = { ...chat.draft, text: '', version: chat.draft.version + 1 }
  bases.delete(chat.id)
  botRevision.value++
  return job
}

export function resetBotDemo() {
  members.clear(); bases.clear(); receipts.clear(); messages.clear()
  guide = emptyGuide()
  catalogVersion++
  botRevision.value++
  skillRevision.value++
}
export function botResponse(url: URL, body: Request, projects: unknown[]) {
  const [, , , first, second, third, last] = url.pathname.split('/')
  if (!first) return catalogCommand(body, projects)
  if (first === 'checkout') return checkout(String(url.searchParams.get('projectId')))
  if (first === 'overview') return { revision: catalogVersion, generatedAt: now(), attentionCount: 0, items: [], triageOnly: [], projects,
    bots: [...members.values()].map(({ bot }) => ({ id: bot.id, ...bot.settings })) }
  if (first === 'creations') {
    if (third === 'receipt') return receipts.has(second) ? { state: 'saved', selectedId: receipts.get(second) } : { state: 'notSaved' }
    if (!receipts.has(second)) {
      if (body.action !== 'saveAssistant') problem('此演示支持新建助手。')
      receipts.set(second, createAssistant(body.settings as AssistantSettings, 'fullAccess').chat.conversation.id)
    }
    return { selectedId: receipts.get(second) }
  }
  if (first === 'setup-guide') {
    if (!second) return guide
    if (second === 'send') return requestProposal(String(body.prompt))
    if (second === 'draft') guide.session.draft = String(body.draft ?? '')
    if (second === 'runtime' && (body.host === 'pi' || body.host === 'dsh')) guide.session.runtime = { host: body.host, model: null }
    if (second === 'reset') { guide = emptyGuide(); return { session: guide.session, dismissedProposalCount: 0 } }
    return guide.session
  }
  if (first === 'setup' && second === 'proposals') {
    const risk = ((body.operations ?? []) as SetupOperation[]).some(op => op.kind === 'update_assistant' || ('permission' in op && op.permission === 'requestEdit'))
    if (third === 'dry-run') return { riskWarnings: risk ? ['核对角色或权限变化。'] : [], requiresRiskAck: risk, advisoryNotes: [] }
    const proposal = guide.proposals.find(p => p.id === third)
    if (!proposal) problem('找不到示例提案。')
    if (last === 'apply') return applyProposal(proposal, body)
    if (last === 'dismiss' && proposal.status === 'pending') { proposal.status = 'dismissed'; return { proposal, receipt: null } }
  }
  if (first === 'assistants' && third === 'configuration') {
    const member = members.get(second)
    if (!member) problem('找不到示例助手。')
    if (body.action) {
      if (body.action === 'skills') Object.assign(member.options.skills, body.choices)
      else if (body.action === 'includeGlobalSkills') member.options.includeGlobalSkills = body.enabled === true
      else problem('此设置超出角色演示范围。')
      member.options.revision++
      skillRevision.value++
      return member.options
    }
    const skills = skillRows(member)
    const role = specialist(member.bot.settings.profile)
    const method = role ? skills.find(skill => skill.name === professionalSkills[role]) : undefined
    const roleSkill = role ? { name: professionalSkills[role], state: method ? (method.enabled ? 'ready' : 'disabled') : 'missing' } : null
    return { options: member.options, skills, roleSkill, composerSkills: skills.filter(s => s.enabled),
      directories: [], scope: { mode: 'default', directories: {}, unavailable: [], reason: null } }
  }
  const member = byChat(first)
  if (member) {
    if (!second) return member.chat
    if (second === 'home-workspace') return null
    if (second === 'rounds' && !third) return runSample(member, body)
    const job = member.chat.rounds.find(j => j.id === third)
    if (second === 'rounds' && job) {
      if (last === 'messages') return { items: [{ id: 1, updatedEventId: 1, createdAt: job.updatedAt, kind: 'message', status: 'completed', text: messages.get(job.id) }],
        cursor: 1, terminal: true, hasOlder: false }
      if (last === 'trace') return { job, terminal: true, duration: 0, partial: false, steps: [], plan: [], questions: [], model: null, usage: null }
      if (last === 'evidence') return { captured: false, reads: [], writes: [], writeFailures: [], files: [] }
    }
  }
  problem('此操作超出助手角色演示范围。')
}
