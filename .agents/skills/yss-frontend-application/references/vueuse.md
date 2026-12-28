# VueUse 选用与生命周期

通用浏览器/交互能力优先核对 `@vueuse/core`，本技能采用 VueUse 15 作为指导基线，不携带依赖模板。新建交互或修改 hook 时读取本页；纯样式、文案无需加载函数目录。不要为减少一行代码把普通 `computed`、函数或 CSS 媒体查询改造成 hook。

## 按职责选择

| 需求 | 候选 | 先核对 |
|---|---|---|
| 事件、元素尺寸、可见性 | useEventListener、useResizeObserver、useIntersectionObserver | 元素 ref 的挂载/替换、监听范围与停止方式 |
| 复制、浏览器能力 | useClipboard 等 | isSupported、权限/失败反馈、真实用户触发 |
| 交互需要视口状态 | useBreakpoints、useMediaQuery | 仅布局响应式优先 CSS；不得形成两套断点来源 |
| 防抖/节流 | useDebounceFn、useThrottleFn | 触发所有者、leading/trailing/maxWait、cancel 与卸载 |
| 按滚动位置自动追加列表 | useInfiniteScroll | 实际滚动容器和短列表是否允许自动追加。自动和手动入口共用分页层的查询、游标、并发和结果合并规则 |
| 倒计时、定时刷新显示 | useCountdown、useIntervalFn | 核对开始、暂停、到期与卸载。按截止时间到期的业务用「截止时刻减当前时刻」计算剩余时间，后台恢复时重新计算 |
| 用户显示偏好 | useStorage、useColorMode | 是否确需持久化、主题已有所有者、存储异常；不存凭证或客户业务数据 |
| 普通组件双向绑定 | Vue defineModel | 已有 useVModel 的 passive/defaultValue 等契约不能机械替换 |

按技能名定位已安装的 `vueuse-functions`，从该技能目录读取 `references/functions.md` 查找候选，再按需打开选定函数的离线用法与类型。单独安装应用技能或本地索引缺失时，使用本页末尾的固定上游技能链接。对照项目锁定版本的类型及文档确认导入、调用签名、选项和清理方式。跨包集成、外部操作和共享状态按实际依赖与任务范围处理。

## 轻量单页读取

没有共享缓存或现成请求管理器时，使用 `@vueuse/core` 的 `useAsyncState`。下面的例子用于单个页面实例内的串行只读刷新。由组件在身份、单位、权限和对象就绪后调用 `refresh()`，任一范围发生变化时销毁旧作用域并新建，不能把旧实例交给新会话。

```ts
import { computed, onScopeDispose, shallowRef } from 'vue'
import { useAsyncState } from '@vueuse/core'

export function usePageRead<T>(read: (signal: AbortSignal) => Promise<T>) {
  const active = shallowRef(true)
  const controller = new AbortController()
  const { signal } = controller
  const { state, isLoading, error, executeImmediate } = useAsyncState(
    async () => read(signal),
    null,
    { immediate: false, onError: () => { /* 由界面根据 error 提示 */ } },
  )

  async function refresh() {
    if (!active.value || isLoading.value) return
    await executeImmediate()
    if (!active.value) clearResult()
  }

  function clearResult() {
    state.value = null
    error.value = undefined
  }

  onScopeDispose(() => {
    active.value = false
    controller.abort()
    clearResult()
  })
  return {
    state: computed(() => active.value ? state.value : null),
    isLoading: computed(() => active.value && isLoading.value),
    error: computed(() => active.value ? error.value : undefined),
    refresh,
  }
}
```

- 示例按 VueUse 15 使用函数工厂，每次执行才启动请求。把 signal 传到实际客户端。默认再次执行会重置结果。若需要保留旧行，先确认同一授权范围、筛选条件与旧行操作约束，再选择 `resetOnExecute: false`。
- 默认失败写入 `error`，不能将 `await` 正常结束当成功。选择 `throwError: true` 时调用方须捕获拒绝。取消和过期错误不提示，界面只展示允许公开的信息。
- 搜索条件变化时不能照搬串行示例跳过最新意图。沿用请求层的并发控制，按请求序号和会话代次拒收旧响应。VueUse 15 的最新执行保护不覆盖所有成功、失败回调及调用方的后续操作。需要多页共享、轮询或失效时按[状态所有者](domain-architecture.md#server-state-与-clientdraft-state-分层双轨)选择。

## 状态和作用域

- 页面独立状态在每次 hook 调用时创建；不要用 createGlobalState/createSharedComposable 意外共享表单、请求或身份数据。
- 同一请求的 `loading`、`data`、`error` 由工程选定的单一请求状态层（如 `@pinia/colada` 或 `useAsyncState`）统一管理。项目采用请求层轮询或后台刷新时由它调度，交互 hook 只提供参数和启停条件。需要自建轮询时，等本次请求完成再安排下一次，切换上下文或卸载时停止调度并处理在途结果。传输取消沿用 service 的 AbortSignal。
- 保留 ref/getter 的响应性，避免先取 `.value` 再传递导致输入静态化。service/callback 本身是函数值，不作为 MaybeRefOrGetter 自动求值；只在接口确需可变输入时采用可适配 composable。
- 在有效组件/作用域内建立副作用；作用域外显式持有并停止 effectScope。异步回调中新建监听不能假设自动属于原组件。
- 按函数核对 stop/cancel/pause，不能笼统声称 VueUse 清理所有副作用。防抖仍有待执行工作时显式 cancel；卸载后检查业务回调、迟到响应和必要资源，不用清空测试全局 timer 掩盖泄漏。

## VueUse 15 的版本边界

v15 的 API 变动需按对应版本核对：templateRef 使用 Vue 的 useTemplateRef 替代，timer 选项和 useThrottleFn 的 trailing 默认值不可照搬旧示例。保持产品触发语义时显式传 leading/trailing 等参数；不要增加兼容分支。涉及生命周期时使用目标工程已有能力验证挂载/卸载、监听清理、pending debounce cancel 与明确 throttle 语义；本版本不提供测试套件。

VueUse 15.1 的 `useCountdown` 将更新后的剩余秒数传入 `onTick(remaining)`。暂停后调用无参数 `resume()` 继续，重设用 `reset(seconds)`，重新计时用 `start(seconds)`。

详细依据：[官方技能](https://github.com/vueuse/skills/tree/1d68392e1c11b29cfbe95bb116e49889f260eb00/skills/vueuse-functions)、[最佳实践](https://vueuse.org/guide/best-practice)、[v15 变更](https://github.com/vueuse/vueuse/releases/tag/v15.0.0)。官网会更新，版本特有行为以安装包及对应 tag 为准。
