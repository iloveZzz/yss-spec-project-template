// Shared by the browser and project.mjs. Only accepted definitions enter this catalog.
// Do not keep records, display aliases, layout, draft values, or revision history here.
/** @typedef {{const:string,title:string}} Choice */
/** @typedef {{title:string, type:string, 'x-widget'?:string, oneOf?:Choice[], items?:{type:string,oneOf:Choice[]}, uniqueItems?:boolean}} Definition */
/** @param {Definition} f */
function kind(f) {
  return f.items ? 'multi' : f.oneOf ? 'single' : (f['x-widget'] ?? 'text')
}
/** @param {...Record<string, Definition>} sources */
export function mergeRegistry(...sources) {
  /** @type {Record<string, Definition>} */
  const result = Object.create(null)
  for (const source of sources) {
    for (const [key, f] of Object.entries(source)) {
      if (!/^x_[a-zA-Z][a-zA-Z0-9_]*$/.test(key)) continue
      const prior = result[key]
      if (
        typeof f.title !== 'string' ||
        !f.title.trim() ||
        (prior && (prior.title !== f.title || kind(prior) !== kind(f)))
      )
        throw Error(key + ' 字段含义或类型已改变。仅改显示名称请用 x-ui.label，更换含义请换标识')
      const options = new Map()
      for (const o of [
        ...(prior?.items?.oneOf ?? prior?.oneOf ?? []),
        ...(f.items?.oneOf ?? f.oneOf ?? []),
      ]) {
        if (
          typeof o.const !== 'string' ||
          !o.const.trim() ||
          typeof o.title !== 'string' ||
          !o.title.trim()
        )
          throw Error(key + ' 选项定义无效')
        if (options.has(o.const) && options.get(o.const) !== o.title)
          throw Error(
            key + ' 选项 ' + o.const + ' 已用于「' + options.get(o.const) + '」，请用新标识',
          )
        options.set(o.const, o.title)
      }
      const choices = Array.from(options, ([id, title]) => ({ const: id, title }))
      const title = f.title
      if (f.items)
        result[key] = {
          type: 'array',
          title,
          uniqueItems: true,
          items: { type: 'string', oneOf: choices },
        }
      else if (f.oneOf) result[key] = { type: 'string', title, oneOf: choices }
      else {
        const widget = f['x-widget']
        if (widget !== undefined && !['money', 'date', 'textarea'].includes(widget))
          throw Error(key + ' 控件无效')
        result[key] = { type: 'string', title, ...(widget ? { 'x-widget': widget } : {}) }
      }
    }
  }
  return result
}
