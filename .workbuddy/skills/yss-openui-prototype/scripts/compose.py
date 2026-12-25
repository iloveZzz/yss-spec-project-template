"""Create an editable Vue project from the local OpenUI and design snapshots."""
import argparse
import json
import shutil
from pathlib import Path

skill = Path(__file__).resolve().parents[1]
design = skill.parent / 'yss-design-ui' / 'assets'
vendor = design / 'shadcn-vue-authoring'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('output', type=Path)
example = parser.add_mutually_exclusive_group()
example.add_argument('--workspace', action='store_true', help='生成多页项目工作区与独立移动交互示例')
example.add_argument('--fields', action='store_true', help='使用带开放字段的任务表单示例')
parser.add_argument('--tokens', type=Path, default=Path('.template-spec/design/tokens/variables.css'))
args = parser.parse_args()
target = args.output
if not args.tokens.is_file():
    parser.error(f'主题参数应指向已有的 CSS 文件 {args.tokens}')
sources = {
    args.tokens: 'src/tokens.css',
    design.parent / 'LICENSE': 'YSS-DESIGN-LICENSE.txt',
    skill / 'references' / 'sources.md': 'COMPONENT-SOURCES.md',
    design / 'appearance': 'src/appearance',
    design / 'prototype-theme.css': 'src/prototype-theme.css',
    vendor / 'theme.css': 'src/theme.css',
    vendor / 'utils.ts': 'src/lib/utils.ts',
    vendor / 'SHADCN-LICENSE.txt': 'SHADCN-LICENSE.txt',
}
groups = 'button input label textarea checkbox table tabs dialog sheet popover'.split()
for group in groups:
    sources[vendor / 'ui' / group] = 'src/components/ui/' + group
if args.workspace:
    for name in ('App.vue', 'ProjectMark.vue', 'DeliverySchedule.vue', 'ReviewTree.vue', 'page.oui', 'projects.ts', 'project.form.schema.json', 'workspace.css'):
        sources[skill / 'assets/workspace' / name] = 'src/' + name
elif args.fields:
    for name in ('App.vue', 'page.oui', 'task.form.schema.json'):
        sources[skill / 'assets/fields' / name] = 'src/' + name
for entry in sources:
    if not entry.exists():
        parser.error(f'缺少素材或主题文件 {entry}')
if target.exists() or target.is_symlink():
    parser.error('请指定未占用的输出目录，不覆盖已有工程')
if target.resolve().is_relative_to(skill) or target.resolve().is_relative_to(design):
    parser.error('请在技能目录外生成原型')
target.mkdir(parents=True)
try:
    starter = skill / 'assets/starter'
    for entry in starter.iterdir():
        if entry.name in ('src','package.json','pnpm-lock.yaml','tsconfig.json','vite.config.ts','index.html','project.mjs'):
            sources[entry] = entry.name
    # Copy the starter first, then fill its component and theme imports.
    for source, name in sorted(sources.items(), key=lambda item: item[1].count('/')):
        dest = target / name
        dest.parent.mkdir(exist_ok=True, parents=True)
        if source.is_dir():
            shutil.copytree(source, dest, ignore=shutil.ignore_patterns('.DS_Store', '__pycache__'))
        else:
            shutil.copyfile(source, dest)
    guide = (skill / 'assets/guide.md').read_text(encoding='utf-8')
    if args.workspace or args.fields:
        name = 'project.form.schema.json' if args.workspace else 'task.form.schema.json'
        fields = json.loads((target / 'src' / name).read_text(encoding='utf-8'))['properties']
        history = {k: v for k, v in fields.items() if k.startswith('x_')}
        (target / 'src/field-history.json').write_text(json.dumps(history, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        guide += (skill / 'assets/field-guide.md').read_text(encoding='utf-8').replace('@FORM@', name)
        if args.workspace:
            guide += '\n工作区共享收藏、草稿与日程。x_due 驱动日程，x_phase 驱动概览。移动入口用 ?mode=mobile。\n'
    else:
        guide += '\n本页用 Actions 和 Records 组合，不支持自动字段绑定。新增业务对象须在宿主明确接入。\n'
    (target / 'README.md').write_text(guide, encoding='utf-8')
    (target / '.gitignore').write_text('node_modules/\ndist/\n', encoding='utf-8')
except Exception:
    shutil.rmtree(target)
    raise
print(target)
