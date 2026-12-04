# 生命周期进度上报

已登记的 Spec 在工作台作业、日常 Codex/终端研发、PR/MR 与 CI 跟进中共用本方法。沿原任务或实际 Issue 保留目标、授权、验收引用和工程结果。业务规则继续由原 Spec、文件或本身作为来源的 Issue 正文维护，工作台汇总实际进展及证据。

## 从哪里读本轮状态

在同一 `dataDir`、`specId` 下查阅。开始或续办先看采用的目标与原验收。取证、上报或接手以后，以对应入口读回的实际结果为准。

| 要核对的事实 | 读回位置 |
| --- | --- |
| 用户确认了哪版内容、覆盖什么范围 | `spec-status` 的 `result.content`，核对 `scope`、当前 `artifactDigest` 与 `confirmedVersion`；主文件、原型和交互说明按实际采用范围核对 |
| 阶段做到了哪里，原检查是否仍有效 | `lifecycle-status` 或 `lifecycle` 的 `result.progress.stages`，同时看 `progress`、`validity` 及报告；用 `recommend-status` 定位待处理阶段、工程和原因 |
| 哪些必验项有足够依据 | 支持逐项结果的 `lifecycle` 或 `lifecycle-status` 的 `result.progress.acceptance`，看 `passed`、`total`、`items` 及对应报告；覆盖待核对时回到采用的 Spec 查明分母 |
| 本轮达到什么终点 | `lifecycle` 的 `result.progress.goal.target`、`status` 和阶段确认，结合 `result.progressHistory` 查当前决定的来源及历史 |
| 工作台是否已受理自动续修 | `progress quality --spec-id` 的 `result`，核对 `roundId`、`sourceJobId`、获准工程、暂停或撤权及预算 |
| 已绑定共享工单的实际状态 | `lifecycle-issue --spec-id` 或 Pi 的 `spec_lifecycle.read`，核对主工单、远程版本、执行步骤、阶段决定及已读回的结果 |

阶段进展可依据已查明的事实上报。宣布本轮完成时，还要核对本轮采用的必验项、适用证据、已安排审查和实际终点。旧版缺少逐项投影时，用原验收和有效报告核对实际覆盖。

## 从主工单接手续办

已配置 GitHub 或 GitLab tracker 的共享轮次，以主工单中的采用版本、执行步骤、状态和证据接续。只读检查用 `yss workbench lifecycle-issue --spec-id <SpecID> --json`。登记和查阅不触发建票。首次授权推进时复用唯一匹配的工单，确认无匹配时创建。完成终点暂未明确时，仍可共享推进已授权的独立步骤。

当前 Pi 作业已获共享授权且提供 `spec_lifecycle` 工具时，按以下顺序开展。

1. 用 `read` 查看当前轮次，再用 `start` 接手已在办的轮次。开始新轮时提交由 Spec 和本次授权范围派生的 `goal`。将 `read` 的 `lifecycle.version` 或上次工单操作回读的顶层 `version` 用于调整计划或补录终点。报告沿用本次接手返回的 `goalVersion` 和 `specDigest`。
2. 先核对现有成果及其适用范围。需要为本次检查固定输入时，在检查前调用 `observeInputs`，提供 `projectId` 和工程内相对 `paths`。把返回的 `inputs` 和 `version` 各作为一项放入报告的 `inputPaths` 和 `versions` 数组。输入变化后复查受影响项。工具未提供该操作时，使用下文的 `progress observe-inputs`。
3. 用 `report` 提交实际结果及证据。在 `scopeRefs` 中保留实际验收编号与 `step:<步骤 ID>`。同阶段、同工程的多个步骤采用同一批凭据时，可在同一报告引用，例如 `["AC-01", "step:check-ui", "step:check-keyboard"]`。用 `read` 核对工单回读的结果，再继续依赖步骤。

共享工单当前按阶段记录人工签收或退回，并可按步骤保留逐项观察和缺口。已有绑定时，使用用户核对的远程 `version` 保存该阶段的实际决定（`lifecycle-confirm` 对应 `--expected-remote-version`），只共享已授权的原因与证据，再读回主工单。仅收到单个 AC 的意见时，保留实际条目、出处及影响到原任务或已授权的共享记录，阶段决定等到取得适用范围的真实答复。本机的逐项决定接口仅适用于本机轮次。

## 定位同一 Spec 与本次目标

以下说明适用于终端接续或本地目标。已有共享轮次时，先在上述主工单核对本轮采用的计划与状态。

接手、续办或交接时，从实际启动信息、既有续办文本和登记结果核实下列身份，保留在当前任务中。

- 工作台 `dataDir` 与 `specId`。自定义数据目录沿用已核实的绝对路径，所有工作台命令使用同一 `--data-dir`。主文件改名仍接续原 Spec 身份。
- 生命周期列表用 `yss workbench query --entity spec --progress-basis effective`。按标题或路径定位已关闭及停用项时补 `--activity all --include-closed`，再核对工程根及主文件相对路径。只读核实和建议使用 `spec-status`、`lifecycle-status`、`recommend-status`。未设置目标与读取失败分别处理，纯查询不登记目标。
- 已登记目标的 `specDigest` 和 `goalVersion` 从同一 Spec 的 `lifecycle --json` 响应读取，分别位于 `result.progress.goal.specDigest` 和 `result.progress.goalVersion`。核对当前产物时读取 `result.spec.content.artifactDigest`，并记录实际采用材料的 commit、工作树摘要或读取时点。新目标采用当前产物时，也可从 `snapshot --json` 的 `result.specs` 找到 `record.id` 等于本次 `specId` 的条目，取其 `content.artifactDigest`。
- 本次目标与完成终点，按范围选择规格交接 `handoff`、本地实现 `local`、合并 `merged` 或环境验证 `environment`，附具体范围与目标引用。完成终点未确定时使用 `pending`，继续有依据且已获授权的步骤，终点明确后再结案。
- 本次适用的阶段及理由。阶段名为 `research`、`analysis`、`spec`、`prototype`、`handoff`、`implementation`、`verification`、`delivery`，按当前范围选择适用项。
- 参与工程的真实 `projectId`、角色和名称。角色为 `spec`、`backend`、`frontend`、`integration`，可包含多个 Backend、多个 Frontend 及集成工程。采用版本分别关联各工程。
- 原 FR/AC、章节、实际 task/Issue 或既有验收链接，以及仍有效的动作授权。

工程任务先核对目标仓库和实际关联仓库的规则、工程材料及验收依据。工作台操作查阅实际使用版本的 CLI 帮助和公开使用说明。专门排查 CLI 实现问题时再定位 CLI 源码。

本地轮次将已核实的新目标写入 `set-goal`，核对响应的 `revision` 与 `specId`，再用 `lifecycle` 读取保存后的目标版本。本地目标版本由范围、终点、适用阶段、参与工程、验收引用及 Spec 摘要共同确定。重复登记当前相同目标时复用既有版本。CLI 返回 `roundId` 时，可用它区分轮次和同轮目标版本。写入始终以实际采用的 `goalVersion` 为准。开始依赖工作时核对已登记目标的采用摘要与当前产物摘要。发现候选 Spec 或共用材料变化时先核实适用性。已有交付确认继续对应其目标，明确启动新一轮后再登记新目标及采用版本。工程实际版本继续随报告证据关联。授权研发直接开始，目标与报告随实际工作补齐。

CLI 帮助列出 `progress cancel-goal`、`progress reopen-goal` 时，可以按用户授权取消目标或开启新一轮。取消保留原因与成果，已启动作业通过各自入口管理。重开保留原 `specId`，即便采用相同范围也取得独立 `goalVersion`。重试沿用原请求 ID 与原输入。收到回执后另外查询当前目标。旧作业和迟到结果沿实际绑定的 `goalVersion` 上报到原轮。引用旧报告前核对其验收、输入、实际工程版本及环境是否仍适用，并在本轮报告记录原报告身份和采用依据。

仅委托规格交接时，使用 `target.kind=handoff`，将规格和交接设为适用阶段。采纳的规格版本已确认且已经交接时，将交接上报为 `done`，摘要写明接收方和采用的版本。现有接手任务或签收记录可作为 `handoff` 凭据附上。目标完成后另行委托研发时，用同一 Spec 开新轮；此前已明确端到端目标的轮次继续执行。

本轮只采用已确认规格的一部分时，若工作台提示规格阶段待处理，直接上报原确认覆盖了哪些规则和采用版本。已有明确决定可以沿用。

## 上报阶段进展

工作台作业和日常终端使用同一 Spec 身份上报。开始或恢复时读取当前目标，取得实质进展、遇到阻塞、验证结果变化、PR/MR 或 CI 状态变化以及达到本次终点时更新相应阶段。重复执行使用稳定请求身份，先核对上次结果再重试。

以现有代码、交接记录、工单结论和已完成的检查判断阶段进度。判断已有依据时直接上报，只有结论会受材料或工程变化影响时才复查对应部分。记录具体判断和剩余工作。每项 `report` 沿用已登记的 `specId`、`goalVersion`、`specDigest`、阶段和参与工程。普通进展可只写判断摘要，版本、输入路径及凭证按实际需要补充。

用 `recommend-status` 续办时，查看 `recommendationItems` 中的阶段、工程和原因。跨工程验收与分仓检查的阻塞可以同时存在。在对应范围上报各自的 `blocker`，已知解除条件时填写 `nextAction`。

| 字段 | 含义 |
| --- | --- |
| `progress` | `unmarked` 未标记，`todo` 待开始，`doing` 进行中，`blocked` 阻塞，`done` 已完成，`skipped` 本次跳过 |
| `validity` | 可省略，默认 `current`。结果未知时用 `unverified`，需复核时用 `needsReview` |
| `versions` | 按 `projectId` 填检查时的完整 Git 提交号 `commit`，有未提交改动时再附该次检查的 `workingTreeDigest`。用 `result.progress.currentVersions` 对照当前观察 |
| `evidence` | 实际文件、产物、命令、测试、合并、环境或验收引用，并附实际结果 |

后台按已登记目标、阶段进展和适用的决定汇总。本轮完成时上报实际结果，证据、版本和检查输入按需提供。检查结果未知、材料不可读或结论有冲突时写明具体缺口。已有决定关联当前范围，明确退回继续有效。

需要复用已有检查、核对候选组合或解释结果差异时，按需附采用的版本和事实引用。

- 本地实现关联真实工程、采用版本、受影响路径、实际命令及结果。需要固定检查输入时，在检查前运行受支持的 `progress observe-inputs --project <实际工程ID> --path <工程相对文件或目录> --json`，可重复指定 `--path`。涵盖检查依赖的共用代码、配置和生成输入。单工程报告填写 `inputPaths: [result.inputs]` 和 `versions: [result.version]`，每个工程各一组并保留原 `observedDigest`。输入变化后复查受影响项。没有 Git 提交或无法取得摘要时，记录实际输入和取证缺口，以回读结果核对是否达到该验收的版本要求。
- 阶段已完成却显示未核实时，先用 `lifecycle-status` 查工程读取、原报告有效性和实际缺项。已有凭证仍适用时，引用原报告并记录复用范围和依据。逐项结果仍缺凭证时，按下文关联该 AC 的实际证据和版本。必要时用 `progress observe-inputs` 核对具体输入。输入确有变化时只复查受影响的验收。
- 采集输入时选择实际工程边界及依赖路径。外层工程使用自身输入，依赖嵌套子仓时按子仓的工程身份采集。固定输入的报告遇到 CLI 可采集而桌面服务拒绝保存时，核对处理写入的服务版本，恢复兼容后沿原请求 ID 重试。读取问题修复后可用 `progress reconcile` 核对原报告是否恢复有效。
- 多个任务同时修改同一工程时，可用受影响的输入范围保存仍适用的结果。只有目标依赖的输入或结果发生实质变化时，再复查对应部分。
- PR/MR 关联实际候选 SHA、目标版本、run/pipeline ID、attempt/job、实际检出或测试的提交组合及必要检查结果。源提交、临时合并提交和队列组合沿平台事实记录。
- 联调与环境验证关联各参与工程的实际版本组合、契约或配置版本、环境及执行结果。分仓检查和组合检查分别保留实际证据。
- 本轮只要求隔离环境验收时，单列共享环境的实际结果。共享流水线失败可在摘要中列出原因及链接，仍按隔离环境的标准判断本轮进度。
- 失败、跳过、取消、允许失败、模拟验证及访问不完整保留真实含义。原验收中仍未验证的范围继续展示。

### 上报验证结果

已获本地工作授权且尚无轮次时，可先读取 `lifecycle` 的当前产物摘要，再用受支持的 `progress begin` 保存 `specId`、`specDigest` 和实际 `stage`。终点未确定时沿原轮保留报告，后续用受支持的 `set-goal --base-goal-version` 补齐。旧版从已知范围和终点登记 `set-goal`，资料不足时先做已授权的独立事项。只读查询、生成续办文本及确认草稿都不启动本轮。

当当前 CLI 的 `lifecycle` 返回 `result.progress.acceptance` 时，先看 `passed`、`total` 和逐项结果。阶段可以完成，仍需补齐本轮采用条款中缺少的验收。调整在办本机目标用 `set-goal --base-goal-version` 传入开始编辑前读取的版本。两个并发修改触及同一验收时，读回当前目标并对照原草稿。

实际检查附本次采用的候选写入 `versions`，保留完整提交号和有未提交修改时的工作树摘要，每项凭证注明检查结果。人工实测的 `evidence` 可用 `kind: acceptance`、`reference: AC-02`、实际观察作为 `label`、重放步骤作为 `replay` 和实际 `outcome`。用日志或测试结果作凭证时，`reference` 填可回读的工程相对路径或 HTTP(S) 地址，`acceptanceRefs` 列出实际覆盖的验收。阶段摘要和 `scopeRefs` 仍可用于阶段与步骤归属。实测未执行、运行环境未知或只覆盖其他 AC 时，保持对应验收待核对。

逐项实测后仍需业务签收时，沿当前候选等待真实决定。已取得授权并可回读实际答复时，用人工确认的 `acceptanceRefs` 记录签收项，`source` 引用签收人及出处。已记录失败的验收在修复后重放原操作，通过凭证的 `resolvesFailures` 保存原报告 ID、`repaired` 和修复原因。查明原失败不适用时，用 `inapplicable` 和实际核对过程说明排除依据。

支持本机逐项决定时，在验证阶段通过 `progress confirm` 传入 `acceptanceRefs`，或用 `lifecycle-confirm --acceptance-ref` 指定用户签收或退回的实际条目。退回另填 `decision: reject`、决定出处 `source` 和理由 `sharedReason`。有效退回需有权人对该项作新的决定，重报实测通过可供复核。旧版按阶段保存用户实际作出的决定。单项意见只在原任务记录对应条目、出处与待处理范围。

当 `progress report --help` 已列出 `targetedReview` 且已决定审查当前候选的共用入口时，先报告 `pending`，再开始审查。结果沿同一审查 `id`、入口及工程范围，用各自稳定的报告 ID 保存。纠正已证实的回归时，提供原回归报告的 `correctsReportId` 及对照依据。读回 `targetedReviews` 可核对待审、待归因、已证实回归或已清除。回传中断时先查原回执。普通局部改动依原验收收尾。

从采用的 Spec 或原任务找齐必验项及层级，再核对目标的 `acceptanceRefs`。目标引用为空、遗漏或过宽时，在原任务指出登记缺口。组合验收记录各工程实际版本及环境。只有确实跳过且没有待完成的必验项时使用 `skipped`。

- **有逐项结果的本机轮次**。按实际执行状态上报阶段和步骤。该段工作已完成时可报 `done`，再读回逐项通过、未验证、失败、待签收或退回，以及整轮 `status`。仍有缺项就沿原轮从未满足且获授权的事项继续。
- **旧版或共享工单未提供逐项结果时**。实际仍缺整体验收时，先上报并读回 `stage=verification`、`role=spec` 的主阶段 `doing`，有明确阻塞时用 `blocked` 并记录原因。确认整体缺口已保存再上报分仓或独立步骤的 `done`，然后复查整轮。整体必验项满足后再报整体验证完成。写回失败时把各仓证据和待同步项留在原任务。

同一阶段同一工程有多个计划步骤时，用 `scopeRefs` 中的 `step:<步骤 ID>` 指定本次所报步骤。可选附报告实际覆盖的验收引用和补充依据。引用旧报告时核对已记录的验收范围与本轮范围。

重试同一写入沿用原报告 ID、请求 ID 和输入，补证或变更内容使用新报告 ID 和请求 ID。回读与实际报告相同的 `goalVersion`、阶段、报告 ID 及确认来源。迟到结果从 `result.progressHistory.reports` 查原报告，另核对当前目标仍按本轮适用的凭证显示。旧候选无法复核而回写失败时，在原任务保留原目标、实测版本、证据和实际错误。

PR/MR 的持续处理沿项目已有跟进方法执行。达到本地实现、合并或环境验证中的本次指定终点后，按原验收报告实际结果及剩余范围。任务完成可使用已有阶段证据，后续新目标由用户触发。

## 本地验收的自动续修与人工续办

`progress begin` 的输入可在用户已委托到本地验收时填 `localAcceptance: true`，读回 `goal.target.kind=local` 核对已登记的终点。是否存在续修委托须另行读回 `progress quality --spec-id <实际Spec ID>`。返回 `result: null` 表示当前没有可读的委托。

已验证的 3.23.2 构建 `12dd7d70` 从工作台本机 Spec 的 Pi 会话受理该委托。先核对本轮采用版的业务确认及适用原型确认，选择实际获准修复的工程和运行范围。用户明确委托后，发送的任务以 **按这份 Spec 实现到本地验收通过** 开头，后接句号或空格及本轮范围。该入口适用于本机 Pi 执行；启用共享生命周期、原生分叉或跨工具交接时，按相应入口的实际能力处理。入口随版本演进，以实际受理结果为准。

提交后到 Spec 详情的「本地验收自动接续」或 `progress quality --spec-id <实际Spec ID>` 查询。读回同轮 `roundId`、实际受理的 `sourceJobId` 和工程范围，且委托当前可用时，才报告自动续修已启用。排队、运行、暂停、等待授权、派发待核对和预算用尽按实际状态分别说明。作业或受理结果未知时，先查源作业、已写改动及回执，再决定续办。

管理使用工作台委托面板，或在 CLI 支持时给 `progress quality` 加当前 `--goal-version` 与 `--input`。按真实授权提交 `{"kind":"pause"}`、`{"kind":"resume"}` 或 `{"kind":"revoke","projectId":"<实际工程ID>"}`。用 `setRoundLimit` 设置本轮 `limit`，用 `setProjectLimit` 设置该 Spec 所属工程的默认 `limit`，填 `null` 沿用上级。默认上限三次，实际额度以回读为准。实际派发计入已用，结果不明的派发保留暂占，首次实施、只读观察和等待 CI 无需扣减。撤权后停止该工程新写入，保留已发生改动和在途结果。续办前查原作业，沿用本轮计数。采用规格新版后，新项仍待授权时，取得实际决定后才用 `authorizeAcceptance` 提交其 `references`，沿用原工程写权与额度。

委托未受理、工作台离线或入口不支持时，按已获授权人工续办。沿用原 Spec、轮次、采用版本与验收，核对原反例及现有改动，继续有依据的独立事项和可修复缺陷，再用实际候选重放原操作。范围外的业务决定、工程写权和合并、部署、对外动作各按真实授权处理。

## 调研来源待关联

有本机记录授权且尚无唯一 Spec 时，查实际帮助并用受支持的 `progress research-sources --project-id <实际工程ID>` 保留原事实、出处和会话。用 `kind: record` 提交稳定的 `id`、`title`、`reference` 和 `session`。有唯一显式归属时可附 `specId`。多个候选按用户实际选择在原 Spec 详情认领，也可用 `kind: claim` 提交原 `id` 和选定的 `specId`。工具缺失时保留原会话与出处。归属确定后按原规则核对业务采用及验收。

## 用户确认与版本变化

用户在进行中的轮次调整验收条件时，同步本轮目标和相关步骤。共享轮次通过主工单更新计划，本地轮次通过 `progress set-goal` 保存同轮目标。上报前从工作台读回目标，用最新条件判断以前的验收结果是否仍然适用。

按真实来源记录自动核实与用户决定。用户或项目明确要求人工业务验收时，即使工作台已有自动核实，原任务仍保留实际待签收范围。没有人工要求时按现有自动核实规则继续。用户仅确认部分范围时，在原任务保留实际决定和其余待验收范围。只有用户另行明确要求调整目标时才调整。

收到覆盖当前完整目标的明确决定且符合接口条件时，通过 `lifecycle` 取得用户实际核对的 `result.progress.evidenceDigest`，记下原始答复来源，按实际决定保存 `confirm` 或 `reject`。规格、业务验收及交付分别使用 `spec`、`verification`、`delivery`，`scope` 与用户已核对的当前目标范围逐字一致，确认绑定实际 `goalVersion`。内容就绪、代码完成、CI 通过和实际合并按各自证据陈述。

确认保存后，后台在决定记录中生成 `stageEvidenceDigest`，用于核对后续变化对该阶段确认的影响。`lifecycle` 的 `result.progressHistory.decisions` 保留这一记录及实际确认输入，提交确认时填写当前整体 `evidenceDigest`。

当前版本内的用户手工更正优先用于展示，保留更正原因和版本。后续 Agent 报告接续该决定并处理实际冲突。用户撤销更正后按现有证据重新汇总。

Spec、目标、参与工程、代码、配置或环境变化后运行 `reconcile` 并核对影响。旧版本成果、报告和确认保留原范围与版本。现有证据与当前工程版本或输入不匹配时，按待核实处理。旧确认的适用范围由对应用户决定及版本证据确定。

共享材料待核实时，对照本 Spec 的已确认材料、当前可观察的变更及原 FR/AC。核实既有确认材料仍适用时，将该材料的关联目标路径写入 `keepConfirmed`。确需采用本轮最新版时，将当前实际可读材料的关联目标路径写入 `adoptLatest`。在 `reason` 中记录已核实的版本、变更、受影响范围和采用依据。普通核实省略 `bindings`，沿用已有绑定。经核实确需调整绑定时才传入完整显式绑定列表，绑定或来源变化后重新读取并核实。该操作记录影响及材料采用依据，用户通过工作台确认就绪的新版内容。

当前 Agent 会话或作业继续原已授权工作，处理本次范围内的反馈、验证和可恢复失败。范围扩大、额外终点或新的业务取舍交由用户明确决定。续办文本保留尚在执行的操作及下一步，宿主实际停止后的执行情况按可取得事实说明。

## 关联 Spec 收尾

已登记的 Spec 达到本轮终点，且本轮改变了共用规则、原型、契约或工程输入时，由本轮 Agent 核实关联 Spec。使用实际工程与路径、运行前后的材料版本、采用关系及原 FR/AC 定位消费者。Git 忽略的已登记原型和生成输入也按实物核对。宽目录命中或旧报告没有输入范围时，先查看实际消费者和原报告，影响未知就保留待核实。

CLI 支持 `workbench impact` 时，用 `--spec-id` 指向本轮 Spec，以重复的 `--change 工程ID:相对路径` 提供已核实的文件差异。可在变更前保存结果的 `baseline`，收尾用 `--baseline` 对照已有提醒。工作台作业可从已写入原工程的成果查看本轮影响。CLI 缺少该命令时，用 `query --progress-basis effective --include-closed` 查 `unverified` 和 `needsReview`，从 `lifecycle-status`、`recommend-status` 和原材料定位关联项。按已知基线区分本轮与存量，只有当前状态可读时注明归属待核实。

- **未核实**。查看原报告、工程版本、输入范围和验收引用。能证明原证据适用于当前范围和环境时，记录复用依据。需要重验时，先采集真实输入，再定向检查、上报并回读结果。联调、合并和环境验证使用实际候选组合。暂缺证据的事项在原 Spec 记明缺口、接手人或接续会话。
- **需复核**。对照确认版与新版，定位实际变化的规则、交互和验收。继续采用已确认的共享材料时用 `review-materials` 记录依据。实质变化按授权同步原 Spec 对应 FR/AC、交互说明或原型，新版内容由用户确认。原交付回查原轮和版本；确需新的交付时沿用原 Spec 开新轮。

同一候选、范围和环境下的共用检查可执行一次，各 Spec 的报告分别记录实际覆盖的验收引用。材料采用与阶段证据分别回读，按需 `reconcile` 核对有效状态。交付摘要列已处理项和仍需接续的事项，沿用原记录承载。

## CLI 能力与保存顺序

先查看终端和当前处理写入的工作台服务的实际构建来源、启动路径及数据目录。同为 3.23.2 的构建可具有不同能力，桌面正在运行时写入可由其内置服务处理。以真实的命令帮助、读取字段、保存回执和回读结果核实支持范围。探测未确认的写入行为时，使用临时工程和独立数据目录。

```sh
yss version
yss workbench --help
yss workbench snapshot --help
yss workbench lifecycle --help
yss workbench progress --help
yss workbench progress set-goal --help
yss workbench progress report --help
yss workbench lifecycle-confirm --help
yss workbench progress confirm --help
yss workbench progress quality --help
yss workbench progress reconcile --help
yss workbench review-materials --help
```

工作台回写缺少接口、权限或执行失败时，在原任务记录实际命令、CLI 和写入服务快照、错误及待同步项，继续本次已授权且具备业务依据的工作和验收。恢复后读取同一数据目录、Spec 和轮次，核对已保存结果再补报。

主 Spec、交互说明或原型保存/更新后，继续通过已有 `workbench register` 接口登记同一主 Spec，再读取真实摘要和进度。`set-goal` 保存目标，`report` 保存阶段证据，`confirm` 保存真实用户决定，`reconcile` 重新核对现有事实，`review-materials` 保存材料核实结果。除 `reconcile` 外，上述四项写入使用 `--input <文件路径|->` 读取 JSON。各次写入均使用稳定 `--request-id` 和 `--json` 返回，保留真实响应。输入文件属于本次临时命令材料，原任务、原验收和业务来源持续沿用。

### JSON 输入与命令示例

以下为字段示例。将占位文本替换为当前工作台、原任务与实际执行取得的值，`stages` 按本次范围选择至少一项，`participants` 只列真实工程。新目标采用当前产物时，`specDigest` 取当前 SpecView 的 `content.artifactDigest`。保存或续办目标后，通过 `lifecycle` 读取 `result.progress.goalVersion` 和 `result.progress.goal.specDigest`，确认前取 `result.progress.evidenceDigest`。

`goal.json` 保存本次目标。

```json
{
  "specId": "<实际Spec ID>",
  "scope": "<本次已授权范围原文>",
  "target": {"kind": "local", "label": "<本次本地实现终点>"},
  "stages": [
    {"stage": "implementation", "applicable": true, "reason": "<适用依据>"},
    {"stage": "verification", "applicable": true, "reason": "<适用依据>"}
  ],
  "participants": [
    {"projectId": "<实际后端工程ID>", "role": "backend", "label": "<工程名称>"}
  ],
  "acceptanceRefs": ["<原任务或FR/AC的实际引用>"],
  "specDigest": "<当前实际Spec摘要>"
}
```

`report.json` 示例为支持逐项结果的本机验证报告。`id` 对应一次实际观察，重试沿用原 ID，新观察用新 ID。实际受测工作树干净时省略 `workingTreeDigest`。普通进展可省略 `versions` 和 `evidence`。旧服务若无 `replay` 字段支持，将重放步骤保留在摘要或原任务，沿用上文的旧版上报顺序。

```json
{
  "id": "<本次观察的稳定ID>",
  "specId": "<同一实际Spec ID>",
  "goalVersion": "<lifecycle的result.progress.goalVersion>",
  "specDigest": "<lifecycle的result.progress.goal.specDigest>",
  "stage": "verification",
  "projectId": "<实际后端工程ID>",
  "role": "backend",
  "progress": "done",
  "validity": "current",
  "summary": "已在实际受测候选上验证 AC-02 的失败恢复",
  "scopeRefs": ["AC-02"],
  "versions": [{"projectId": "<实际后端工程ID>", "commit": "<执行检查时的完整 Git 提交号>", "workingTreeDigest": "<有未提交改动时的实际工作树摘要>"}],
  "evidence": [{"kind": "acceptance", "reference": "AC-02", "label": "提交失败后再次打开，原草稿与输入均保留", "replay": "断开测试服务，提交已有输入，再打开同一草稿", "outcome": "passed"}]
}
```

`confirmation.json` 只填用户已明确表达的实际决定，`source` 指向确认人及原始答复出处。按具体确认事项选择适用 `stage`，决定值为 `confirm` 或 `reject`。

```json
{
  "specId": "<同一实际Spec ID>",
  "goalVersion": "<当前目标版本>",
  "stage": "verification",
  "scope": "<与当前goal.scope逐字相同的已展示范围>",
  "evidenceDigest": "<用户本次核对的result.progress.evidenceDigest>",
  "source": "<实际用户答复出处>",
  "decision": "confirm"
}
```

`material-review.json` 记录一次材料核实。先从同一 `dataDir` 和 `specId` 的 `lifecycle` 响应读取 `result.spec.content.materialReviewDigest`，填入 `observedDigest`。摘要缺失时记录材料核实待同步。示例沿用已确认材料，需要采用当前可读版本时，将 `keepConfirmed` 改为 `adoptLatest`，填入本次采用的实际关联目标路径并更新理由。

```json
{
  "specId": "<同一实际Spec ID>",
  "observedDigest": "<lifecycle的result.spec.content.materialReviewDigest>",
  "reason": "<已核实的材料版本、当前变更、对应FR/AC及采用依据>",
  "keepConfirmed": ["<已核实仍适用的实际关联材料目标路径>"]
}
```

命令中的 `YSS_PROGRESS_DATA_DIR`、`YSS_PROGRESS_SPEC_ID` 和各请求 ID 变量取自本次已核实上下文。以下命令分别用于对应操作，执行 `confirm` 前先核对适用阶段的真实证据、当前摘要和用户答复。每个操作使用各自稳定的请求 ID，相同请求重试沿用原 ID 和原载荷。相同 ID 配不同内容会冲突，响应未知时先核实已有结果。材料来源、绑定或采用结论变化时，重新读取摘要，核实后用新请求 ID 提交。

```sh
yss workbench --data-dir "$YSS_PROGRESS_DATA_DIR" snapshot --json
yss workbench --data-dir "$YSS_PROGRESS_DATA_DIR" progress set-goal --input goal.json --request-id "$YSS_PROGRESS_GOAL_REQUEST_ID" --json
yss workbench --data-dir "$YSS_PROGRESS_DATA_DIR" lifecycle --spec "$YSS_PROGRESS_SPEC_ID" --json
yss workbench --data-dir "$YSS_PROGRESS_DATA_DIR" progress report --input report.json --request-id "$YSS_PROGRESS_REPORT_REQUEST_ID" --json
yss workbench --data-dir "$YSS_PROGRESS_DATA_DIR" lifecycle --spec "$YSS_PROGRESS_SPEC_ID" --json
yss workbench --data-dir "$YSS_PROGRESS_DATA_DIR" progress confirm --input confirmation.json --request-id "$YSS_PROGRESS_CONFIRM_REQUEST_ID" --json
yss workbench --data-dir "$YSS_PROGRESS_DATA_DIR" progress reconcile --spec-id "$YSS_PROGRESS_SPEC_ID" --request-id "$YSS_PROGRESS_RECONCILE_REQUEST_ID" --json
yss workbench --data-dir "$YSS_PROGRESS_DATA_DIR" lifecycle --spec "$YSS_PROGRESS_SPEC_ID" --json
yss workbench --data-dir "$YSS_PROGRESS_DATA_DIR" review-materials --input material-review.json --request-id "$YSS_PROGRESS_MATERIAL_REVIEW_REQUEST_ID" --json
```

## 交接与 Agent 续办请求

Spec 交接先核实同一 `dataDir` 和 `specId`，附实际采用的主 Spec、关联产物、工程版本、原验收、完成终点及当前缺口。自定义目录放在受控续办上下文中，分发模板使用占位项。

查询范围限于本次已知的工作台数据目录，使用默认工作台时也要核对记录对应的工程根及主文件。没有匹配记录和其他可信目录依据时，说明记录缺口并用当前工程材料继续。Pi 若使用隔离稿，按工作区映射核对其与原工程的对应关系。纯进度询问按只读查询处理，在会话反馈结果。

终端 `request` 和工作台可复制续办文本将主文件的「来源摘要」与生命周期上报上下文分开。续办已登记目标时，沿同一 `dataDir` 和 `specId` 用 `lifecycle` 核对 `result.progress.goalVersion` 及 `result.progress.goal.specDigest`，用于阶段上报。用 `result.spec.content.artifactDigest` 核对当前产物。Pi 作业绑定目标时会附本次运行的目标版本和摘要。作业没有阶段回写能力时，把逐项实测、候选版本和缺口留给原任务按权限补报。作业完成或接收成果只记录对应作业事实，阶段核实使用实际已保存的凭证。

接收方先核对主文件及关联原型、交互说明。主文件来源摘要相同也要检查关联材料：有 `materialChanges` 时结合已确认版本、当前可观察版本和实际可读文件定位差异，有缺项时按可用的 `snapshot` 或 `lifecycle` 只读核实。共享材料可能继续采用已确认快照，此时分别写明当前采用版本和可观察的新版。Pi 隔离续办同时核对隔离稿实际带入的文件，原工程的版本线索只能证明原工程的状态。正文或材料无法读取时，指出具体缺口和受影响的判断。

明确受影响的 FR/AC、还需复核的检查及仍可沿用的依据。按已确认的范围和版本复用工作台记录及真实用户答复，再在本次授权内继续。保存或修改产物后仍登记原主 Spec，阶段报告继续写回同一数据目录及 Spec。
