# OpenUI 桌面与 iOS 交互样例

[交付日程](http://127.0.0.1:5652/?review=stable#calendar/index/) · [桌面工作区](http://127.0.0.1:5652/) · [移动预览](http://127.0.0.1:5652/?mode=mobile) · [直接编辑项目](http://127.0.0.1:5652/?mode=mobile#all/edit/P101) · [任务表单](http://127.0.0.1:5653/)

两个工程均由 yss-openui-prototype 生成。桌面采用 yss-cli/ui 普通工作台浅色玻璃主题，iOS 采用 yss-cli/mobile-app 的亮色主题，SCRM 提供表单操作参考。来源与差异见[工程说明](workspace/COMPONENT-SOURCES.md)。通用样式在 [platform.css](workspace/src/platform.css)，导航与选择在 [WorkspaceShell](workspace/src/kit/WorkspaceShell.vue) 和 [SingleSelect](workspace/src/kit/SingleSelect.vue)。示例只操作单角色合成数据。刷新或确认重置会清空这次会话，未提交或发布。

## 可以这样体验

1. 在「全部项目」切换阶段，再输入项目名。用右侧按钮在卡片、表格间切换。点击左上角侧栏开关，切页后检查展开状态。
2. 打开「产品手册改版」编辑项目阶段。桌面用搜索、方向键和回车，手机先试取消再试完成。未改选时拖动面板标题向下关闭。改选后通过明确操作结束。
3. 改备注，点返回，切至草稿箱恢复。点击放弃再取消，继续保存，检查详情。切换到我的收藏并取消一个星标，核对列表更新。
4. 在任务表单打开「新增任务」，填写内容后按 Esc，确认层按 Esc 应返回原来的表单。也可在「修改组合」给任务增加固定单选测试嵌套选择。
5. 打开「交付日程」。桌面点月历右箭头切换到 2027 年 1 月，点 8 日定位「服务中心工作台」。点行尾进入详情，返回后检查焦点和日期高亮。手机上按月浏览，滚动至末行。

## 跳变与闪烁复测

Chrome 桌面 1440 × 940 和触控模拟 390 × 844。用同一组操作采样每个动画帧的元素位置、透明度、选择值及遮罩是否存在。以下为本次样例观测值。

| 操作 | 调整前 | 调整后 |
| --- | --- | --- |
| 日程首行内横向移动鼠标 26 次 | 103 次移入与移出事件，悬停滤镜反复缩小点击区 | 1 次进入，点击整行有效。[桌面日程](evidence/desktop-calendar.png) · [手机日程](evidence/mobile-calendar.png) |
| 手机切换阶段 | 结果另起一行，列表顶部从 237px 移到 265px | 数量在标题旁更新，连续切换 12 次都在 237px。 |
| 桌面从列表进入详情 | 正文最低透明度为 0.35 | 直接显示，透明度保持 1，返回后恢复滚动与焦点 |
| 手机从「进行中」试选「已完成」再取消 | 退场时遮罩消失，选择提前回退 | 退出期间保留遮罩和「已完成」，关闭后字段仍为「进行中」 |
| 手机面板下拉 60px 后松手 | 顶部从 622px 单帧回到 562px | 180ms 平滑回位，超过关闭距离后从当前位置退出 |

## 核对记录

| 范围 | 本地结果 |
| --- | --- |
| 桌面 Chrome | [默认图标栏](evidence/desktop-index.png)、[展开](evidence/desktop-expanded.png)、[列表和收藏反馈](evidence/desktop-table.png)、[下拉与表单](evidence/desktop-select.png)。实测顶栏 40px，侧栏 62 / 168px，表单 24px，文字 12px，组间距 10px，标签间距 4px |
| 触控模拟 | [分段筛选](evidence/mobile-index.png)、[选择面板](evidence/mobile-select.png)、[放弃确认](evidence/mobile-discard.png)、[保存回读](evidence/mobile-saved.png)。输入高 46px，主保存动作高 50px，底栏高 66px。验证下拉取消、未确认选择保护、清空回焦、底栏边缘防误触、最后一行可达和滚动恢复 |
| Safari | iPhone 17 模拟器，[交付日程](evidence/ios-calendar.png)、[滚动到底](evidence/ios-end.png)、[首页](evidence/ios-index.png)、[编辑与日期框](evidence/ios-edit.png)、[面板](evidence/ios-select.png)。面板与滚动到底由临时测试页触发，使用相同构建资源。Safari 核对渲染，操作链由 Chrome 完成。未做物理设备、触觉、真实软键盘及深色模式验收 |
| 断点与回归 | 320、375、390、430、719、720、768、960、1199、1200、1440、1920 CSS px。日程另测 949 和 950px 月历显隐、跨月定位与待安排分组。核对列表和编辑页横向溢出、下拉边界、减少动效、高对比回退。默认、工作区和任务三个模板通过类型检查与构建。跨页草稿、停用值、导入、撤销重做和固化副本通过 |

需要重启时进入 workspace 或 fields，运行 pnpm install --frozen-lockfile 和 pnpm build。工作区运行 pnpm preview --port 5652 --strictPort，任务表单使用 5653。旧原型继续使用各自的源码快照。
