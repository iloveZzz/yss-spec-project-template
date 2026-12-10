import pluginVue from 'eslint-plugin-vue'
import { withVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'

const testFileIgnores = [
  '**/*.{test,spec}.{ts,tsx,js,mjs}',
  'src/**/__tests__/**',
  'src/tests/**',
]

const nonViewImportRestrictions = [
  {
    // Block alias imports (@/views/**) and relative imports traversing into views/
    // (including ./views/..., ../views/..., ./../views/..., and ../../src/views/...).
    regex: '^(?:@/views(?:/|$)|(?:\\.\\.?/)+(?:src/)?views(?:/|$))',
    message:
      '禁止非路由/测试入口导入 views/（页面内私有引用请使用相对路径；跨页复用请下沉至共享层或 Tier 2 的 features/、domains/）。',
  },
]

const crossViewRootRestrictions = [
  {
    // For view root files (e.g. src/views/<Page>/index.vue or src/views/<Group>/<Page>/index.vue),
    // block 1-level and 2-level cross-view relative imports into another page's private dirs or entry,
    // excluding "."/".." directory names so legitimate nested intra-page imports remain allowed.
    regex:
      '^(?:\\./)*\\.\\./(?:\\.\\./)?[^./][^/]*/(?:(?:components|hooks|schemas)(?:/|$)|index\\.vue(?:[?#]|$))',
    message:
      '禁止跨视图直接导入另一页面的私有目录或入口；请提取到共享层或按 Tier 2 规范下沉至 src/features/、src/domains/。',
  },
]

const crossViewPrivateSubdirRestrictions = [
  {
    // Inside a page's components/hooks/schemas directories, 1-level "../" stays within the same page
    // (allowing intra-page sibling dirs such as ../Header/index.vue); block 2-level "../../<OtherPage>/..." escapes.
    regex:
      '^(?:\\./)*\\.\\./\\.\\./[^./][^/]*/(?:(?:components|hooks|schemas)(?:/|$)|index\\.vue(?:[?#]|$))',
    message:
      '禁止跨视图直接导入另一页面的私有目录或入口；请提取到共享层或按 Tier 2 规范下沉至 src/features/、src/domains/。',
  },
]

export default withVueTs(
  { ignores: ['dist/**', 'node_modules/**', '.agents/**', '.claude/**', '.workbuddy/**'] },
  pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,
  {
    // Keep page entry filenames and vendored component names.
    files: ['src/views/**/index.vue', 'src/components/ui/**/*.vue'],
    rules: { 'vue/multi-word-component-names': 'off' },
  },
  {
    // Level 1 zero-dependency boundary guard (static import / static re-export literal matching only).
    // Known blind spots: 3+ level cross-group relative escapes, deeply nested intra-page subdirs
    // (e.g. components/A/B/C.vue -> ../../Header/index.vue), intermediate ".././" or URL-encoded
    // specifiers, dynamic imports (including literal import('...'), variable imports, and
    // import.meta.glob), and symlinks. Upgrade to Level 2 (eslint-plugin-boundaries / Sheriff)
    // for full module graph and Public API enforcement.
    files: ['src/**/*.{ts,tsx,js,mjs,vue}'],
    ignores: ['src/App.vue', 'src/router/**', 'src/router.{ts,js,mjs}', ...testFileIgnores],
    rules: {
      'no-restricted-imports': ['error', { patterns: nonViewImportRestrictions }],
    },
  },
  {
    // View root files: enforce both alias/views-segment bans and 1-2 level cross-view relative bans.
    files: ['src/views/**/*.{ts,tsx,js,mjs,vue}'],
    ignores: ['src/views/**/{components,hooks,schemas}/**', ...testFileIgnores],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [...nonViewImportRestrictions, ...crossViewRootRestrictions] },
      ],
    },
  },
  {
    // Files inside page private dirs (components/hooks/schemas): allow 1-level intra-page sibling imports
    // (e.g. ../Header/index.vue) while still blocking alias/views-segment and 2-level cross-view escapes.
    files: ['src/views/**/{components,hooks,schemas}/**/*.{ts,tsx,js,mjs,vue}'],
    ignores: testFileIgnores,
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [...nonViewImportRestrictions, ...crossViewPrivateSubdirRestrictions] },
      ],
    },
  },
)
