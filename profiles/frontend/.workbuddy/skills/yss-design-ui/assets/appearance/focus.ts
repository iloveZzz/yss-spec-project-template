/** Let Reka restore focus unless another control has taken it during the exit transition. */
export function preserveOutsideFocus(event: Event): boolean {
  const active = document.activeElement
  if (!active || active === document.body || active === document.documentElement) return false
  if (event.target instanceof Node && event.target.contains(active)) return false
  if (active.closest('[inert], [hidden]')) return false
  event.preventDefault()
  return true
}
