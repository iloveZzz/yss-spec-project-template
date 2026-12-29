# 分技术栈 `.opencodereview/rule.json` 参考模板

OCR 按「`--rule` > `<repo>/.opencodereview/rule.json` > `~/.opencodereview/rule.json` > 内嵌 70 份系统默认规则」四层解析。**强烈建议所有规则条目均开启 `"merge_system_rule": true`**，以保留 OCR 内置的 Java/MyBatis/SQL/TS/JS 等底层缺陷规则，在其上叠加 YSS 架构与业务规范。

> 仅 `review` 工程的 `project` 安装范围会默认生成 `user-owned` 的 `.opencodereview/rule.json`；其余 6 类工程不自动落盘该文件，团队可按下方模板按需创建并提交至目标仓。

## 一、YSS Java 后端（`backend`）推荐模板

```json
{
  "include": ["**/*Mapper.xml", "**/*.sql", "**/application*.yml", "**/application*.yaml"],
  "exclude": ["**/target/**", "**/generated-sources/**", "**/generated-test-sources/**"],
  "rules": [
    {
      "path": "**/*.java",
      "merge_system_rule": true,
      "rule": "叠加检查 YSS 后端工程边界：七模块或六模块 DDD 严守 domain/infrastructure 不依赖 client、client 零 web/jackson-databind 依赖、Web 生产源码零 *WebConvertor 与 MapStruct；核查资金 BigDecimal 精度与舍入、事务与幂等键防重入、显式鉴权与越权防护、以及 Boot 4 / Jackson 3 严格线协议与 BasePage 忽略字段配置。"
    },
    {
      "path": "**/*Mapper.xml",
      "merge_system_rule": true,
      "rule": "重点核查 MyBatis XML 中的 ${} SQL 注入风险、动态 <if test> 空串/类型判断错误、缺少 WHERE 的全表扫描风险、大查询无分页与 Mapper 方法签名及 XML id 拼写一致性。"
    },
    {
      "path": "**/*",
      "merge_system_rule": true,
      "rule": "优先报告功能回归、权限越权、并发数据损坏与未处理异常；每条发现注明具体文件位置、触发条件与可观察后果；不报告纯个人格式偏好。"
    }
  ]
}
```

## 二、YSS Vue 3 前端（`frontend`）推荐模板

```json
{
  "include": ["**/*.vue", "**/*.form.schema.json"],
  "exclude": ["**/dist/**", "**/node_modules/**", "**/*.d.ts", "**/src/components/ui/**"],
  "rules": [
    {
      "path": "**/*.vue",
      "merge_system_rule": true,
      "rule": "叠加检查 Vue 3 响应式陷阱（解构 props/reactive 导致失活、watch 竞态与未清理副作用）、异步提交幂等与失败恢复、分页/刷新旧行归属与焦点保护，以及禁止绕过本地 shadcn-vue / FormKit / VueUse 底座手写冲突原生控件。"
    },
    {
      "path": "**/*.{ts,tsx}",
      "merge_system_rule": true,
      "rule": "核查 API 请求/响应类型与真实 OpenAPI 契约一致性、错误处理与空值边界、客户端 XSS/不安全 HTML 注入与 SSR 环境 window/document 守卫。"
    }
  ]
}
```

## 三、独立审查仓 / 跨仓通用（`review` 默认基础模板）

```json
{
  "include": ["**/*.vue", "**/*.sql", "**/*Mapper.xml"],
  "exclude": ["**/dist/**", "**/target/**", "**/node_modules/**", "**/generated/**"],
  "rules": [
    {
      "path": "**/*.java",
      "merge_system_rule": true,
      "rule": "叠加检查 YSS DDD 分层边界、事务与并发幂等、BigDecimal 资金精度、显式鉴权与严格 JSON 线协议校验。"
    },
    {
      "path": "**/*.vue",
      "merge_system_rule": true,
      "rule": "叠加检查 Vue 3 响应式完整性、异步竞态与卸载清理、提交幂等/失败恢复及本地 shadcn-vue / FormKit 组件底座一致性。"
    },
    {
      "path": "**/*",
      "merge_system_rule": true,
      "rule": "优先识别功能回归、权限越权、数据损坏与未处理异常；不报告纯格式偏好；每条发现说明具体位置、触发条件与后果。"
    }
  ]
}
```

## 四、生效规则调试验证

修改 `.opencodereview/rule.json` 后，用以下命令核对实际合并结果（应同时可见 `System-Specific Rules` 与 `User-Specific Rules` 两段）：

```sh
ocr rules check src/main/java/com/example/OrderService.java
ocr rules check src/views/OrderDetail.vue
```
