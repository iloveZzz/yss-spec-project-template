import { pack } from './kit/fieldValues'
export type Project = { id: string } & Record<string, string>
export function sampleProjects(): Project[] {
  return [
    [
      '产品手册改版',
      'active',
      '2026-12-21',
      '12500',
      'design product',
      '统一产品插图与功能说明，交付可打印文件。',
    ],
    [
      '城市巡展物料',
      'review',
      '2026-12-18',
      '32600',
      'design ops',
      '确认三座城市的展台尺寸与配送窗口。',
    ],
    [
      '服务中心工作台',
      'active',
      '2027-01-08',
      '68000',
      'product dev',
      '梳理客服常用入口与工单处理顺序。',
    ],
    ['客户体验回访', 'research', '2026-12-29', '8600', 'ops product', '按使用场景整理首轮访谈。'],
    [
      '门店导视更新',
      'active',
      '2026-12-24',
      '25300',
      'design ops',
      '核对入口、收银台与等候区标识。',
    ],
    ['年度数据看板', 'review', '2026-12-23', '41600', 'product dev', '核对指标说明和导出格式。'],
    ['团队知识库整理', 'done', '2026-12-09', '3200', 'dev ops', '归档旧手册并检查索引。'],
    [
      '新客户入门指南',
      'research',
      '2027-01-12',
      '9200',
      'product design',
      '明确首次使用的关键任务。',
    ],
    ['移动端导航优化', 'done', '2026-12-10', '17850', 'design dev', '已交付触控与无障碍方案。'],
  ].map(([name, x_phase, x_due, x_budget, teams, note], i) => ({
    id: 'P' + (101 + i),
    name,
    x_phase,
    x_due,
    x_budget: x_budget + '.00',
    x_team: pack(teams.split(' ')),
    note,
  }))
}
