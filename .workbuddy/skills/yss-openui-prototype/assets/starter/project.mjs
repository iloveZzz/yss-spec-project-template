// Convert an applied design from this local project into another editable source tree.
import { mergeRegistry } from './src/kit/fieldRegistry.js'
import { createHash } from 'node:crypto'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'

const root = dirname(fileURLToPath(import.meta.url))
const mainFiles = [
  'index.html',
  'README.md',
  'package.json',
  'pnpm-lock.yaml',
  'tsconfig.json',
  'vite.config.ts',
  'project.mjs',
  'COMPONENT-SOURCES.md',
  'SHADCN-LICENSE.txt',
  'YSS-DESIGN-LICENSE.txt',
]
const sha = (data) => createHash('sha256').update(data).digest('hex')
function sourceTree() {
  const files = new Map()
  function visit(name) {
    const full = join(root, name)
    const stat = lstatSync(full)
    if (stat.isSymbolicLink()) throw Error('不复制链接 · ' + name)
    if (stat.isDirectory()) {
      for (const n of readdirSync(full).sort()) {
        if (n.startsWith('.') || ['dist', 'node_modules'].includes(n)) continue
        visit(name + '/' + n)
      }
    } else if (
      stat.isFile() &&
      (mainFiles.includes(name) ||
        /\.(vue|ts|js|css|oui|json|svg|png|webp|jpe?g|woff2?)$/i.test(name))
    ) {
      files.set(name, readFileSync(full))
    } else throw Error('请先核对未支持的工程资源 · ' + name)
  }
  for (const f of [...mainFiles, 'src']) visit(f)
  return files
}
export function projectHash(files = sourceTree()) {
  return sha(JSON.stringify([...files].map(([name, data]) => [name, sha(data)])))
}
function createCopy(input, output) {
  if (!input || !output)
    throw Error('用法：node project.mjs 设计副本.json 已存在父目录下的新工程名')
  const target = resolve(output)
  const parent = realpathSync(dirname(target))
  if (parent === root || parent.startsWith(root + sep)) throw Error('新工程须在原工程之外')
  const files = sourceTree()
  const { payload, checksum } = JSON.parse(readFileSync(input, 'utf8'))
  if (!payload || checksum !== sha(JSON.stringify(payload)))
    throw Error('固化文件不完整，请从生效稿重新导出')
  const { format, base, entries } = payload
  if (format !== 'openui-project/2' || base !== projectHash(files))
    throw Error('工程基线不匹配，请回到导出时的源码版本')
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 2)
    throw Error('缺少设计声明')
  const historyPath = 'src/field-history.json'
  if (files.has(historyPath) && (!payload.registry || entries.length !== 2))
    throw Error('缺少字段含义，请重新固化')
  for (const [i, entry] of entries.entries()) {
    const suffix = i === 0 ? '.oui' : '.form.schema.json'
    // Never use an output path supplied by the packet.
    const matched = [...files].filter(
      ([path, data]) =>
        path.endsWith(suffix) && sha(data.toString().replaceAll('\r\n', '\n')) === entry.origin,
    )
    if (matched.length !== 1 || typeof entry.text !== 'string' || !entry.text.trim())
      throw Error('无法唯一定位原始声明 · ' + suffix)
    if (i === 1) {
      const next = JSON.parse(entry.text)
      if (files.has(historyPath)) {
        const prior = JSON.parse(files.get(historyPath).toString())
        const origin = JSON.parse(matched[0][1].toString())
        const catalog = mergeRegistry(prior, origin.properties, payload.registry, next.properties)
        files.set(historyPath, Buffer.from(JSON.stringify(catalog, null, 2) + '\n'))
      }
    }
    files.set(matched[0][0], Buffer.from(entry.text + '\n'))
  }
  mkdirSync(target)
  try {
    for (const [name, data] of files) {
      const file = join(target, name)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, data, { flag: 'wx' })
    }
    writeFileSync(join(target, '.gitignore'), 'node_modules/\ndist/\n')
  } catch (e) {
    rmSync(target, { recursive: true, force: true })
    throw e
  }
  console.log(target)
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    createCopy(process.argv[2], process.argv[3])
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
