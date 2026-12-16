// Synthetic, scoped to the four comparison steps. JR and JZ are separate fixtures.
export const people = [
  ['林嘉禾', '联系人甲', '男', '复诊咨询'],
  ['陈安', '联系人乙', '女', ''],
  ['周知夏', '联系人丙', '男', ''],
  ['许宁', '联系人丁', '女', ''],
  ['钟鸣', '联系人戊', '男', ''],
  ['程远', '联系人甲', '男', ''],
].map(([name, contact, gender, tag], i) => ({
  id: 'PA000' + (i + 1),
  name,
  contact,
  gender,
  tag,
  owner: '员工甲',
}))
export const contacts = Array.from('甲乙丙丁戊己庚', (n, i) => ({
  id: 'C00' + (i + 1),
  name: '联系人' + n,
  owner: '员工甲',
  type: '默认类型',
  phone: '1380000000' + i,
  state: i === 0 ? '潜在' : '待跟进',
}))
export const visits = [
  {
    id: 'JR0005',
    name: '林嘉禾',
    patient: 'PA0001',
    contact: '联系人甲',
    title: '门诊复诊随访',
    stage: '待接诊/待服务',
    status: '进行中',
    area: '—',
    date: '—',
  },
  {
    id: 'JR0002',
    name: '陈安',
    patient: 'PA0002',
    contact: '联系人乙',
    title: '住院诊疗记录',
    stage: '住院',
    status: '进行中',
    area: '住院部',
    date: '2026-11-08',
  },
  {
    id: 'JR0001',
    name: '林嘉禾',
    patient: 'PA0001',
    contact: '联系人甲',
    title: '住院手术记录',
    stage: '手术',
    status: '进行中',
    area: '住院部',
    date: '2026-11-05',
  },
  {
    id: 'JR0003',
    name: '林嘉禾',
    patient: 'PA0001',
    contact: '联系人甲',
    title: '既往住院记录',
    stage: '出院',
    status: '已出院',
    area: '住院部',
    date: '2026-10-20',
  },
]
export type Visit = (typeof visits)[number]
export const stages = ['住院', '术前检查', '手术', '术后监护', '出院']
export const clinical = {
  id: 'JZ20261201',
  name: '张建国',
  title: '2026 冠脉搭桥住院手术',
  stage: '术前检查',
  hospital: '安贞吉林医院',
  doctor: '李明远',
  contact: '张志强（二儿子）',
  diagnosis: '冠状动脉粥样硬化性心脏病（三支病变，左主干狭窄 60%），心功能 II 级',
}
export const viewers = ['李明远（主管医生）', '陈总管（超级管理员）']
