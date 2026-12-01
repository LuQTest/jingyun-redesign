# 内容安全 Demo 交互与文案审核报告

**审核范围**：[03_内容安全Demo](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo) 全部 13 个 HTML 页面及 `app.js`、`common.js`、`security.css`、`styles.css`
**对照依据**：[内容安全功能规划.md](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/内容安全功能规划.md) 及企业后台 Operate 模式交互与文案规范

> [!IMPORTANT]
> **总体结论**：Demo 整体视觉风格统一、业务主链路（编辑→敏感词→审核→发布→防篡改/防刷/水印）覆盖度高，但存在 **3 类必须修复的问题**：
> 1. **高危操作缺防呆 & 死控件较多**：删除角色、永久封禁 IP、删除防刷策略、重置告警密钥等无二次确认；「内容审核」筛选栏与已处理「查看」、资源库行内操作与名称检索、文章编辑关键字输入等均未绑定交互。
> 2. **状态机与联动口径穿帮**：非法新增文件删除后状态变成「已恢复」；未来发布时间点「通过并发布」未提示定时发布；批量加水印会覆盖「上传时手动跳过」的公章图；防篡改「标记已处理」未说明基线是否同步更新；管理角色权限勾选实时生效而名称需点保存。
> 3. **全站术语不统一**：「提示确认 / 提示 / 提示放行 / 提示词」「保留说明 / 编辑说明」「详细内容 / 正文」「添加数据 / 添加文章 / 新增…」混用。

---

## 一、全局与跨页共性问题

### 1. 术语与文案统一建议表

| 概念 | 当前混用情况 | 建议统一口径 | 涉及页面 |
| --- | --- | --- | --- |
| 敏感词分类 | 规划文档写「违法」，Demo 全写「违法违规」 | 统一为「违法违规」（同步更新规划文档） | [敏感词库管理.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L36)、[敏感词命中日志.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L56) |
| 提示类敏感词 | 「提示确认」「提示」「提示放行」「**提示词**」 | 策略名用「提示确认」，结果用「提示放行」，**禁用「提示词」**（易与 AI Prompt 混淆），改用「提示类敏感词」 | [文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L251)、[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L163) |
| 敏感词放行说明 | 「保留此用词的说明」「编辑说明」「保留说明」 | 统一为「保留说明」 | [文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L224)、[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L184)、[敏感词命中日志.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L39) |
| 文章正文 | 表单写「详细内容」，检测结果/审核抽屉写「正文」 | 统一为「正文」（若旧系统沿用「详细内容」，则命中字段标签同步） | [文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L89) |
| 新建主按钮 | 「添加数据」「添加文章」「新增敏感词」「新增策略」「添加」 | 列表页统一「新增 + 对象」（如「新增文章」），禁用偏底层的「添加数据」 | [文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L57)、[文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L30) |
| 角色命名 | 岗位名词（内容编辑、安全运维）与动词（内容审核、内容发布）混用 | 统一为岗位名词：**内容编辑、内容审核员、内容发布员、安全运维** | [管理角色.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L58-L60) |
| HTTP 响应格式 | 「拒绝访问（403）」vs「限流（返回 429）」 | 统一为「拒绝访问（403）」「限流（429）」 | [基础防刷.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L125) |

### 2. 公共组件与导航缺陷

1. **危险按钮样式缺失**：[管理角色.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L36) 使用了 `.btn.ghost.danger-text`，但 [styles.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/styles.css) 与 [security.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/security.css) 均未定义该类，导致「删除角色」无任何危险视觉提示；另有多处删除确认弹窗按钮误用紫色 `.btn.primary` 而非红色 `.btn.danger`。
2. **弹窗/抽屉缺少键盘 `Esc` 关闭**：[common.js](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/common.js#L38-L45) 仅支持点遮罩和关闭按钮，不支持按 `Esc` 关闭当前打开的弹窗/抽屉。
3. **Toast 停留时间过短**：[common.js](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/common.js#L13) 写死 `2200ms`，较长的警告文案（如「已保存草稿，命中 4 处敏感词，提交审核前需处理」）来不及读完就消失，建议 `warning`/`error` 类型延长至 `3500ms`。
4. **顶部搜索框为假控件**：[app.js](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/app.js#L84-L88) 顶部搜索框设置了 `readonly` 且带下拉箭头图标，点击无反馈，易误导评审。
5. **菜单分组与规划文档偏差**：[app.js](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/app.js#L30-L39) 将「文章编辑」直接放进侧边栏一级菜单，且自创「站点资源」分组把「站点配置 · 图片水印」与「资源库」归在一起（规划文档中「站点配置」与「资源库」并列，且权限树 [管理角色.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L48) 也跟着把「站点配置」放进了「站点资源」下）。
6. **批量操作栏缺少「清空选择」**：`.batch-bar` 仅显示「已选择 N 项」，未提供一键取消勾选；未勾选时顶部批量按钮仍呈可点击态，建议未选时置灰或将批量操作按钮收进 `.batch-bar` 中上下文展示。

---

## 二、逐页交互与文案审核明细

### 1. 原型首页（[原型首页.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/原型首页.html)）

- **状态覆盖入口偏少**（P2）：[L24](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/原型首页.html#L24) 「文章编辑」链接写死了 `?state=rejected`，缺少直接演示「新建草稿」「已发布再编辑」的入口。
- **7 项安全措施闭环缺失**（P2）：规划中的「评论与互动约束（一期）」和「接口签名校验 / 运维 FIM 前置条件（二期）」因无后台页面未在首页体现，对外汇报时容易被追问遗漏，建议底部补一张「非页面类安全约束」说明卡片。

---

### 2. 文章系统 · 列表（[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 交互缺陷 | [L186](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L186) 行内「查看」全为死链接，无点击响应 | 点击打开只读详情抽屉（含正文预览与审核记录时间轴） |
| **P0** | 逻辑漏洞 | [L250](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L250) / [L259](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L259) 下线「已发布 · 修改待审」（ID 1085）时静默清除 `editing = false`，确认框和结果框均未告知修改稿会被作废 | 确认框明确提示「其中 N 条正在审核中的修改稿将一并撤回作废」 |
| **P0** | 逻辑漏洞 | [L321](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L321) 草稿/已下线修改稿在列表直接点「提交审核」，**跳过了敏感词检测** | 列表提交审核需触发敏感词校验（命中阻断/提示词时引导进入编辑页处理） |
| **P0** | 交互防呆 | [L275-L280](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L275-L280) 「批量删除」未拦截「已发布 / 待审核 / 推送记录」等状态，且确认按钮为普通紫色 `.btn.primary` | 限制仅可删除草稿/已驳回/已下线原文章（其余自动跳过并进结果弹窗），确认按钮改为红色 `.btn.danger` 并命名「确认删除」 |
| **P1** | 逻辑偏差 | [L266-L271](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L266-L271) 「批量发布」跳过已下线未修改的记录（ID 1072）并提示「需审核通过后发布」，与规划 3.1.1 及行内「重新发布」矛盾 | 对已下线未修改记录要么支持批量重新发布，要么跳过原因写「已下线内容请通过行内『重新发布』操作」 |
| **P1** | 逻辑偏差 | [L258](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L258) `withPush` 统计只查静态 `r.pushTo`，未检查对应推送记录当前是否仍为 `published`，先下线 1087 再下线 1086 会提示与结果矛盾 | 改为动态统计 `rows` 中 `pushFrom === r.id && status === 'published'` 的数量 |
| **P1** | 交互缺陷 | [L213](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L213) / [L324](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L324) 「待发布」且为未来时间的 1082 点「发布」直接变「已发布」，未体现定时发布语义 | 未来发布时间点击发布后，Toast 明确提示「已设为定时发布，将于 2026-11-26 08:00 自动上线」，并给状态补充「定时待上线」标识 |
| **P1** | 逻辑偏差 | [L283-L314](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L283-L314) 批量迁移允许勾选推送记录后在结果里跳过，而规划要求含推送记录时直接拦截提示「仅支持迁移原文章」 | 确认交互口径：若保留弹窗后跳过，应在弹窗内提前标明「含 N 条推送记录将自动跳过」 |
| **P1** | 数据穿帮 | [L154](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L154) `办理流程` 标为「无栏目授权」，但列表中展示了 ID 1083 且可对其操作；[L36](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L36) 搜索框写「标题 / 副标题 / 关键字」但 [L204](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L204) 只搜了 `title` | 修正演示数据（如把无授权栏目改为「旧版归档」），并同步搜索范围或修正 placeholder 为「文章标题」 |
| **P2** | 文案优化 | [L41-L47](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L41-L47) 「即将下线（7 天内）」挂在「发布时间」标签下名不副实；[L121](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L121) 「301 跳转」偏技术术语 | 标签改为「时效筛选」；提示改为「迁移后访问链接将更新，原链接自动跳转（301）至新地址；文章状态不变，无需重新审核」 |

---

### 3. 文章系统 · 新增编辑（[文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 交互缺陷 | [L63-L66](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L63-L66) 关键字框写「输入后回车」但未绑定回车新增和标签删除；[L80](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L80) 图片上传/选库、[L130](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L130) 「预览」无响应；缺少「返回列表」入口 | 补全关键字回车添加/点击 `×` 删除；为「预览」「上传」补模态/Toast 反馈；页头增加「返回列表」 |
| **P0** | 交互缺陷 | [L253-L254](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L253-L254) 提交审核成功后，仅改了状态胶囊，表单仍可编辑、按钮仍是「提交审核」、审核记录未新增一条记录 | 提交后切换表单只读（或弹出「已提交，返回列表 / 撤回」），并往「审核记录」Tab 顶部插入新提交记录 |
| **P0** | 校验缺失 | [L234-L255](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L234-L255) 清空必填项「文章标题」仍可提交审核；未校验「下线时间必须晚于发布时间」 | 增加标题非空、下线时间合法性校验并给出行内错误提示 |
| **P1** | 逻辑缺陷 | [L207](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L207) `key: f.name + '|' + d.w` 在同一字段多次命中同一词时会覆盖 `notes`，造成多卡片互相干扰 | 改为按「字段 + 敏感词」合并为一张卡片列出全部命中片段（只填一次保留说明），或按索引区分 key |
| **P1** | 状态穿帮 | [L270-L281](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L270-L281) 直接点「添加数据」新建草稿时，页面却预填了旧文章正文和 5 条驳回审核记录；列表传入的 `id` 未被使用 | 无 `id` 时显示空白新建态 + 审核记录空态（或页面顶部提供 Demo 场景切换条：新建草稿 / 被驳回 / 已发布再编辑） |
| **P1** | 体验优化 | [L220-L226](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L220-L226) 点击右侧敏感词命中卡片无法定位到左侧对应输入框；编辑正文后不提示检测结果已过期 | 点击命中项自动切回「基础信息」Tab 并滚动/聚焦到对应字段；正文变更时在右侧标示「内容已修改，请重新检测」 |
| **P2** | 文案优化 | [L251](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L251) 「请填写提示词的保留说明」歧义；[L224](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L224) 占位符不够引导 | 改为「请为『提示确认』类敏感词填写保留说明」；输入框占位符改为「请说明保留该词的合理原因，供审核员复核（必填）」 |

---

### 4. 内容审核（[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 交互缺陷 | [L35-L43](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L35-L43) 整个筛选栏（栏目/模型/提交人/日期/标题/查询/重置）完全未绑定 JS；[L169](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L169) 「已处理」行内「查看」点不动 | 补齐筛选与重置逻辑；点击已处理「查看」复用抽屉以只读模式展示内容、敏感词、审核意见与时间轴 |
| **P0** | 风险盲区 | [L106-L123](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L106-L123) 批量通过支持一键「直接发布」，但未提示所选内容中包含命中敏感词的记录（如 ID 1084、1079） | 勾选内容含敏感词命中项时，弹窗顶部强制展示黄色警示条：「其中 N 条命中提示类敏感词，建议逐条查看保留说明后再通过」 |
| **P1** | 逻辑漏洞 | [L131](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L131) / [L218](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L218) ID 1084 发布时间为未来时间（2026-11-26 09:00），点击「通过并发布」仅提示「已通过并发布」，易误解为已即时上线 | 判断未来发布时间，抽屉内标明「定时发布：2026-11-26 09:00」，Toast 提示「已通过，将于 2026-11-26 09:00 定时发布」 |
| **P1** | 交互细节 | [L94](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L94) / [L117](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L117) 意见框缺 `0/500` 字数统计；批量驳回框输入时未自动清除错误红框；「已处理」Tab 缺少按「审核结果」筛选 | 增加实时字数统计；补 `bmOpinion` 的 `input` 清错监听；切换至「已处理」时展示「审核结果」筛选下拉 |
| **P2** | 文案优化 | [L98-L99](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L98-L99) 「通过」与「通过并发布」并排，单看「通过」不明确流向；[L141](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L141) 「间隔分钟：1440」像字段名 | 按钮改为「通过（进入待发布）」「通过并发布」；「间隔分钟」改为「弹出间隔：1440 分钟（每 24 小时）」 |

---

### 5. 敏感词库管理（[敏感词库管理.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 交互缺陷 | [L115-L143](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L115-L143) 导入弹窗文件写死、「下载模板」「下载失败明细」无响应；选择「用导入内容覆盖」后导入结果仍硬编码「词库已存在，已跳过」 | 根据单选框动态切换结果弹窗的「覆盖更新 / 跳过」汇总与明细；补「下载模板」「下载失败明细」反馈 |
| **P1** | 逻辑与统计 | [L184-L187](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L184-L187) 顶部「阻断提交 / 提示确认」把已停用的词也算进去了；筛选后底部分页仍固定显示 `共 1,248 条` 和 63 页 | 明确统计口径（只计已启用或在副文案标注「含停用」）；筛选时 `pageInfo` 同步显示当前命中条数 |
| **P1** | 跨页联动 | [L180](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L180) 「近 7 天命中」跳转 `敏感词命中日志.html` 未带词条参数；[L206](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L206) 判重未做全半角/大小写归一化；输入时未清红框 | 跳转携带 `?word=xxx`；新增/编辑判重使用与检测一致的归一化规则，补 `input` 清错监听 |
| **P2** | 文案优化 | [L231](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L231) 批量删除漏了「删除后不再检测，已有命中日志保留」；[L118](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L118) 「词库中已存在的词」；[L132](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L132) 「未导入」混杂跳过和失败 | 补齐批量删除后果文案；改为「重复词处理方式」；结果拆分为「成功 / 跳过 / 失败」或清晰注明明细类型 |

---

### 6. 敏感词命中日志（[敏感词命中日志.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html)）

- **日期筛选失效 & 未承接词库跳转参数**（P1）：[L21](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L21) / [L62-L75](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L62-L75) 日期框未参与过滤、重置也不还原日期；建议读取 `?word=` 自动填入关键词筛选。
- **内容标题不可跳转 & 搜索范围偏窄**（P2）：[L67](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L67) 命中内容不能点击跳转查看；[L25](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L25) 搜索框建议支持「命中词 / 内容标题 / ID / 操作人」。

---

### 7. 管理角色（[管理角色.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 高危无防呆 | [L101](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L101) 点击「删除角色」无二次确认直接删除；[L36](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L36) `.danger-text` 样式未定义 | 补红色危险样式 + 二次确认弹窗（提示关联账号影响，若已绑定账号需先解绑或迁移） |
| **P0** | 保存逻辑分裂 | [L92-L99](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L92-L99) 权限勾选直接实时修改内存数据，而角色名/说明要点「保存」才生效；[L72](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L72) 超级管理员说明框和「保存」按钮未禁用 | 使用草稿副本编辑，点击「保存」时统一落盘，切换未保存角色时提醒；超级管理员整体只读并隐藏保存按钮 |
| **P1** | 规划缺口 | [L46-L51](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L46-L51) 权限树缺少「系统配置 · 图片水印」和「人员架构 · 管理角色」；缺少「查看」与写权限的联动依赖 | 补全缺失模块权限点；勾选写权限时自动勾选「查看」，取消「查看」时自动取消该行其余权限 |
| **P1** | 文案缺失 | [L45](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L45) / [L80](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L80) 紫色高亮了 4 个关键权限点，但页面无图例说明，也未说明「叠加栏目授权生效」 | 在权限区顶部增加一行轻提示：「紫色加粗为内容安全核心权限；内容管理类权限需叠加账户的『栏目授权』共同生效」 |

---

### 8. 防篡改监控（[防篡改监控.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 逻辑穿帮 | [L176](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L176) 「非法新增」文件（如 `shell.php`）点「删除文件」后，状态竟变成「**已恢复**」 | 拆出「已删除」状态，或将处置状态统一命名为「已清理/已恢复」并按类型显示精确结果 |
| **P0** | 业务闭环漏洞 | [L79-L90](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L79-L90) 运维热修复后点击「标记已处理」，未说明**是否将当前线上文件同步为新基线**（不更新则 10 分钟后再次误报） | 弹窗内增加勾选项「同步将当前文件更新为发布基线（避免下次巡检重复告警）」，并说明操作写入管理日志 |
| **P1** | 状态不同步 | [L142-L146](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L142-L146) 异常全部处理后，「站点基线」Tab 中的 `异常 2` / `异常 1` 不随处理结果减少 | 站点基线异常数动态由 `EV` 中 `state === '待处理'` 实时汇总 |
| **P1** | 交互细节 | [L35-L41](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L35-L41) 缺「重置」按钮、日期筛选无效、无空状态；[L182](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L182) `markNote` 错误红框不会自动清除；[L96](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L96) 删除文件确认按钮是紫色主按钮 | 补重置与空状态；清错监听；「删除文件」确认按钮改为红色 `.btn.danger`「确认删除」 |
| **P2** | 文案优化 | [L114-L116](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L114-L116) 「处理人」列混放了「姓名·时间」与「姓名·说明」；[L38](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L38) 「已标记处理」略拗口 | 改表头为「处理记录」（统一展示「处理人 · 时间」+ 下一行说明）；状态改为「已确认忽略」或「已人工确认」 |

---

### 9. 告警设置（[告警设置.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 高危无防呆 | [L118](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L118) 点击签名密钥「重置」无二次确认且输入框值未变化；[L47](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L47) 脱敏展示点「复制」仅弹假 Toast | 「重置」必须二次确认（警告「旧密钥立即失效，外部 FIM 推送将中断」），重置后生成并短暂明文展示新密钥 |
| **P1** | 校验缺失 | [L54-L62](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L54-L62) 取消勾选全部告警事件或静默分钟填 `0`/负数都能直接保存 | 校验至少勾选 1 项事件、静默时长为正整数；「测试告警」提示按当前已保存/当前表单配置发送 |
| **P2** | 文案优化 | [L74](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L74) 站内消息开关锁死但未注明「必选」；[L60](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L60) 「重复告警」表意反直觉；[L37](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L37) 「FIM」缩写无解释 | 站内消息加副文案「默认开启，不可关闭」；「重复告警」改「告警静默」；「FIM」写为「文件完整性监控（FIM）」 |

---

### 10. 基础防刷（[基础防刷.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 高危无防呆 | [L269](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L269) 删策略、[L279](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L279) 删 UA、[L286](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L286) 移白名单、[L301-L303](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L301-L303) 解封/加白/永久封禁 **6 个操作全部无二次确认** | 为删除策略、移除白名单、永久封禁补齐二次确认弹窗（永久封禁标明后果并支持填写原因） |
| **P0** | 功能缺口 | [L218](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L218) UA 规则无「编辑」功能，改处置方式只能删了重建；[L256-L264](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L256-L264) 策略窗口/阈值/时长未校验正整数；[L283](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L283) IP 正则允许 `999.999.999.999/99` 且未判重 | 补 UA 编辑弹窗；补策略数字正整数校验与 IP/CIDR 合法性及去重校验 |
| **P1** | 逻辑与反馈 | [L302](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L302) 同一 IP 可反复加入白名单且「仅记录」加白后变「已解封」；[L48](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L48) / [L224](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L224) / [L278](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L278) 开关切换无 Toast 反馈；[L86](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L86) 日期筛选无效 | 已在白名单的 IP 隐藏或置灰「加入白名单」；所有即刻生效的开关统一弹 Toast 确认生效；补日期过滤与重置 |
| **P2** | 文案优化 | [L25](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L25) Tab 名「防刷设置」与后三项层级不对等；[L297](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L297) 请求详情硬编码搜索路径 | 第一 Tab 改为「频控策略」；请求详情按触发规则匹配模拟路径；搜索引擎卡片补说明「按反向 DNS 校验，防止伪造 UA 绕过」 |

---

### 11. 图片水印（总后台：[系统配置-图片水印.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/系统配置-图片水印.html) / 站点：[站点配置-图片水印.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/站点配置-图片水印.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 交互 Bug | [L155](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/系统配置-图片水印.html#L155) 「恢复默认」只重置了内部 `state` 和透明度，**未重置**启用开关、水印类型单选框与显隐行、文字内容、颜色圆点选中态、最小尺寸、应用范围，导致表单与预览彻底错位 | 完整重置全部表单控件状态并重绘预览 |
| **P1** | 逻辑与状态 | [站点配置 L160-L166](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/站点配置-图片水印.html#L160-L166) 选中「跟随总后台默认」时底部仍显示可点击的「恢复为总后台默认」；关闭「启用水印」后下方字段未置灰；图片水印「上传 / 从资源库选择」无响应 | 跟随默认态隐藏「恢复为总后台默认」按钮；关闭总开关时弱化下方配置项；补齐图片上传反馈 |
| **P1** | 文案穿帮 | [L154](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/站点配置-图片水印.html#L154) 站点页即使关闭水印或切为跟随默认，点保存仍提示「本站新上传图片按此配置加水印」 | 按当前模式与开关状态动态返回保存 Toast 文案 |
| **P2** | 规则说明缺失 | 页面未交代规划中的 2 条关键规则：① 字号/图片大小按底图宽度自动缩放（否则用户会找字号设置）；② 仅对新上传图片生效，存量图在资源库处理 | 在水印文字/图片行下补注「尺寸按底图宽度自动等比缩放」；在预览卡片底部补注「仅对新上传图片生效，存量图片请在资源库批量处理」；「始终不加」改「自动豁免（不加水印）」 |

---

### 12. 资源库（[资源库.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html)）

| 优先级 | 类别 | 问题位置与现象 | 修改建议 |
| --- | --- | --- | --- |
| **P0** | 交互缺陷 | [L26](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L26) 名称搜索无效、[L30](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L30) 「重置」无响应、[L38](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L38) 「创建目录」无响应、[L121](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L121) 行内「预览 / 下载原图 / 下载 / 删除」全为死链接 | 补全名称过滤、重置、行内删除（带引用数警示确认）、下载 Toast 和图片预览弹窗（支持切换「水印图 / 原图」对比） |
| **P0** | 业务风险 | [L160-L167](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L160-L167) 批量添加水印会直接给「上传时手动跳过」的 `official-seal-sample.png`（公章样例）加上水印，且没有任何警示 | 批量加水印确认框检测并提醒「含 N 个上传时手动跳过的资源（如公章/二维码），是否仍强制添加」或提供「跳过手动豁免项」勾选（默认勾选） |
| **P1** | 交互防呆 | [L177](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L177) 批量删除被引用资源时确认按钮为紫色 `.btn.primary`「确认」且未提示前台裂图风险；[L146-L152](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L146-L152) 重复打开上传弹窗会重复插入同名文件 | 改为红色 `.btn.danger`「确认删除」，明确提示「删除后已引用的文章图片将无法显示」；上传前支持移除待上传文件或去重 |
| **P2** | 交互与文案 | [L69](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L69) 同一批次既传风景图又传二维码时，整批勾选「本次跳过水印」粒度过粗；未标明「需跳过水印权限」；缺少分页与总条数 | 建议支持单文件行内勾选「跳过水印」（批次勾选作为全选快捷项），并补充权限说明与总条数统计 |

---

## 三、建议修复优先级排期

1. **第一批（演示必改 · P0）**：
   - 补齐高危操作二次确认与 `.btn.danger` 样式（角色删除、永久封禁、删策略/UA/白名单、重置告警密钥、文章/资源删除）。
   - 修复所有页面死控件（内容审核筛选与已处理查看、文章列表查看、资源库检索/重置/行内操作、文章编辑关键字输入与提交后状态锁）。
   - 修复 4 个明显逻辑 Bug：水印「恢复默认」状态错乱、防篡改删非法文件变「已恢复」、管理角色保存语义分裂、资源库批量加水印覆盖公章图。
2. **第二批（评审与 PRD 对齐 · P1）**：
   - 补齐定时发布提示、批量通过敏感词风险警示、防篡改「标记已处理」同步基线选项、防篡改站点基线异常数联动、敏感词导入覆盖选项联动与跳日志带参。
3. **第三批（文案统一与打磨 · P2）**：
   - 按本文第一节术语表全站统一文案，补充水印自动缩放/仅对新图生效说明、管理角色核心权限图例、原型首页「非页面类安全约束」卡片与多状态入口。
