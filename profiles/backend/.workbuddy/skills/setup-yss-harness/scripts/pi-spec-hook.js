import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./spec-hook.mjs', import.meta.url))

export default function specSourceRefresh(pi) {
  pi.on('tool_result', async (event, ctx) => {
    if (event.isError || !['edit', 'write'].includes(event.toolName)) return
    const path = event.input?.path ?? event.input?.file_path ?? event.input?.filePath
    if (typeof path !== 'string' || !/\.(?:md|markdown)$/i.test(path)) return
    const cwd = ctx?.cwd || process.cwd()
    try {
      const child = spawn(process.execPath, [script, '--host', 'pi', '--event', 'post-tool-use'], {
        cwd, stdio: ['pipe', 'ignore', 'ignore'], windowsHide: true, signal: ctx?.signal, timeout: 9000,
      })
      child.on('error', () => {})
      child.stdin.on('error', () => {})
      child.stdin.end(JSON.stringify({ cwd, tool_input: { path } }))
    } catch {
      // No notifications, session writes or retries.
    }
  })
}
