"""Create an editable Vue project from the local OpenUI and design snapshots."""
import argparse
import shutil
from pathlib import Path

skill = Path(__file__).resolve().parents[1]
design = skill.parent / 'yss-design-ui' / 'assets'
vendor = design / 'shadcn-vue-authoring'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('output', type=Path)
parser.add_argument('--tokens', type=Path, default=Path('.template-spec/design/tokens/variables.css'))
args = parser.parse_args()
target = args.output
sources = {
    args.tokens: 'src/tokens.css',
    design / 'prototype-theme.css': 'src/prototype-theme.css',
    vendor / 'theme.css': 'src/theme.css',
    vendor / 'utils.ts': 'src/lib/utils.ts',
    vendor / 'SHADCN-LICENSE.txt': 'SHADCN-LICENSE.txt',
}
groups = 'button input label textarea checkbox table tabs dialog sheet popover'.split()
for group in groups:
    sources[vendor / 'ui' / group] = 'src/components/ui/' + group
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
        if entry.name in ('src','package.json','pnpm-lock.yaml','tsconfig.json','vite.config.ts','index.html'):
            sources[entry] = entry.name
    # Copy the starter first, then fill its component and theme imports.
    for source, name in sorted(sources.items(), key=lambda item: item[1].count('/')):
        dest = target / name
        dest.parent.mkdir(exist_ok=True, parents=True)
        if source.is_dir():
            shutil.copytree(source, dest, ignore=shutil.ignore_patterns('.DS_Store', '__pycache__'))
        else:
            shutil.copyfile(source, dest)
    (target / '.gitignore').write_text('node_modules/\ndist/\n', encoding='utf-8')
except Exception:
    shutil.rmtree(target)
    raise
print(target)
