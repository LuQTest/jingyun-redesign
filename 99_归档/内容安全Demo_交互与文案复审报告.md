# 景云「内容安全 Demo」交互与文案复审报告

> **审核范围**：[03_内容安全Demo](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo)（全部 13 个 HTML 页面 + `app.js`、`common.js`、`styles.css`、`security.css`）
> **对照依据**：[内容安全功能规划.md](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/内容安全功能规划.md)、企业后台 Operate 模式交互启发式与 UX 文案规范
> **评审方式**：双通道独立评审（多组人工视角逐页代码走查 + `impeccable detect` 静态扫描 + `1440×900` 桌面浏览器实测）
> **已确认决策口径**：
> 1. 优先修复 **P0 状态机与高危防呆漏洞**，首轮改造覆盖 **Top 5 高优范围（含全部 P0 及关键 P1）**；
> 2. **列表批量与弹窗交互规范统一以「文章系统-列表」为准**（保持下拉式「批量操作」菜单及列表既有交互形态，补齐未勾选约束与 `Esc` 关闭，其余列表页向其对齐）。

---

## 一、总体评估与健康度评分

### 1. 总体结论

本套 Demo 紧扣景云政务/签证多站点 CMS 的六态发布审核、敏感词校验、防篡改基线、图片水印覆盖与防刷处置场景，业务主链路完整，风险前置提示与结果汇总弹窗的思路扎实（明显优于通用后台模板）。

当前综合评分为 **23 / 40（Acceptable）**，距离可直接交付研发的工程级原型主要存在 **3 类缺口**：

1. **P0 核心状态机与风控漏洞**：审核处理覆盖提交时间且丢失审核留痕、「批量通过」残留直接发布选项并漏判弹窗定时；基础防刷允许白名单与永久封禁共存且解封/加白无二次确认；文章列表推送源硬编码、推送下线后批量发布报错张冠李戴、当日定时判定截断时分。
2. **P1 锁定/配置语义与 1440px 布局截断**：文章提审锁定漏禁 chip/开关/按钮、已发布改稿提交与撤回状态错乱；站点水印「恢复为总后台默认」仅回填参数不切回联动；防篡改缺失文件仍提示「设为新基线」；`1440×900` 下文章列表表格横向溢出约 `200px`，`发布时间` 截断且 `下线时间` 被挤出视口。
3. **跨页文案、危险态与基础可访问性不足**：多处术语混用（`添加数据/添加文章/新增`、`详细内容/内容/正文`、`账户/账号`、`20 / page / Go to`）；部分高危操作缺 `.btn.danger` 或二次确认；辅助灰字 `#8c8c8c`、警告黄 `#d48806`、危险红 `#ff4d4f` 均未达 WCAG AA `4.5:1`，且自定义 `div` 按钮不可键盘聚焦。

### 2. Nielsen 10 项启发式评分

| # | 启发式原则 | 评分（0–4） | 核心问题摘要 |
| :-: | --- | :-: | --- |
| 1 | 系统状态可见性 | 3 | 批量结果弹窗清晰，但日期框缺字段语义、防刷角标漏计永久封禁、已处理审核抽屉丢失本次审核节点 |
| 2 | 系统与现实世界匹配 | 2 | 混杂「添加数据」「20 / page」「Go to」「详细内容/正文」「账户/账号」等研发/英文腔与多套术语 |
| 3 | 用户控制与自由 | 2 | 撤回/取消定时/解封/加白/停用阻断词均无确认或撤销；列表缺一键重置；`Esc` 关不掉文章列表 `#popMenu` |
| 4 | 一致性与标准 | 2 | 文章列表与敏感词库批量交互不统一；多处高危操作误用紫色 `.btn.primary` 或普通样式；空值 `-`/`—` 混用 |
| 5 | 错误预防 | 2 | 批量通过未重置「直接发布」单选；白名单 IP 可同时「永久封禁」；水印保存无空值/负数校验；新增角色跳过脏检查 |
| 6 | 识别而非回忆 | 2 | 栏目树混入异模型栏目点开直接空表；列表/审核日期框无前缀标签；顶栏站点与管理员为不可点击的假下拉 |
| 7 | 灵活性与效率 | 2 | 缺快捷键与部分搜索框回车查询；1440px 下文章列表表格溢出约 200px 导致日期截断、`下线时间` 挤出视口 |
| 8 | 美观与极简设计 | 3 | 政务/安全后台布局紧凑、状态分层清晰，但文章列表三栏 + 13 列表格偏拥挤，`.metric-card::before` 装饰条泛用 |
| 9 | 错误识别、诊断与恢复 | 2 | 列表空态无清空筛选入口；已驳回文章点「更多」仅显「暂无可用操作」且「查看」抽屉无驳回意见；校验失败不切回报错 Tab |
| 10 | 帮助与文档 | 3 | 原型首页补充了非页面约束卡片，但站点水印联动语义、防篡改基线更新口径、Webhook 验签方式缺就地指引 |
| **合计** | | **23 / 40** | **Acceptable（核心链路完整，需集中修复状态机、防呆与术语）** |

### 3. 亮点（建议保留）

1. **批量风险前置与结果闭环**：[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L358-L387) 批量下线前统计级联推送与作废修改稿数量，执行后按「成功 / 跳过 + 具体原因」分层呈现，操作预期清晰透明。
2. **跨栏目迁移防呆清晰**：[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L399-L440) 目标栏目树直接灰显异模型、无授权、当前栏目并说明理由，自动过滤推送记录。
3. **主次状态视觉分层**：主状态采用色点表达，叠加态（修改待审 / 推送 / 定时 / 下线后有修改）采用轻量小标签区分，列表扫描效率高。

---

## 二、自动化扫描与浏览器实测证据

### 1. 静态检测汇总（`impeccable detect --json`）

扫描 [03_内容安全Demo](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo) 全部 17 个文件（13 HTML + 2 CSS + 2 JS），退出码 `2`，共检出 **45** 条发现（`40 warning`、`5 advisory`、`0 error`）：

| 规则 | 级别 | 计数 | 甄别结论 | 根因定位与处理建议 |
| --- | :---: | :-: | --- | --- |
| `low-contrast` | `warning` / `advisory` | 27 | **真阳性（需修复）** | 见下表 4 组 Token 根因，修改 [styles.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/styles.css) 与 [security.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/security.css) 即可全站收敛 |
| `side-tab` | `warning` | 14 | **1 处根因级联 13 页** | [styles.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/styles.css#L606) `.metric-card::before` 3px 顶部色条实际仅用于敏感词库与防篡改两页，建议去掉装饰条改用干净边框/字重层级 |
| `shape-assembled-illustration` | `advisory` | 2 | **合理占位（低优）** | [系统配置-图片水印.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/系统配置-图片水印.html#L82-L94) 与 [站点配置-图片水印.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/站点配置-图片水印.html) 的离线矢量预览底图，可按需换真实示例照片 |
| `repeating-stripes-gradient` | `advisory` | 2 | **误报（无需改）** | 水印 Logo 缩略图槽位的 `repeating-conic-gradient` 为语义化 PNG 透明底棋盘格，非装饰斜纹 |

**对比度根因修复清单（WCAG AA 目标 ≥ 4.5:1）**：

| 当前色值组合 | 实测对比度 | 位置 | 建议替换色值 |
| --- | :-: | --- | --- |
| `#8c8c8c` on `#fff` / `#fafafa` / `#fcfbff` / `#fcf9ff` / `#fff7f7` | `3.2–3.4:1` | [styles.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/styles.css#L11) `--sub` 及多处硬编码 | 调深为 `#666666` 或 `#595959`（≥ 5.7:1） |
| `#ffffff` on `#ff4d4f` / `#ff4d4f` on `#ffffff`、`#fcfbff` | `3.2–3.3:1` | [styles.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/styles.css#L653)、[security.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/security.css#L21)、[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L11) | 调深为 `#cf1322` 或 `#d9363e`（≥ 4.6:1） |
| `#389e0d` on `#f6ffed` | `3.4:1` | [security.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/security.css#L37) `.mini-tag.green` | 调深为 `#237804`（≥ 5.1:1） |
| `#d48806` on `#fffbe6` | `2.8:1` | [styles.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/styles.css#L687) `.status-pill.warn` | 对齐 `.alert-bar.warn` 改为 `#874d00`（≥ 6.5:1） |

### 2. 桌面浏览器实测结果（`1440×900`）

实测 5 个代表页面（`原型首页`、`文章系统-列表`、`文章系统-新增编辑`、`内容审核`、`基础防刷`），全部返回 HTTP `200`、**0 条控制台报错、0 条未捕获异常、0 个资源加载失败**。实测直接暴露 3 项交互/布局缺陷：

1. **[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html) 横向溢出**：在 `1440×900` 下左侧主导航（`220px`）+ 栏目树 + 13 列表格总宽达 `1150.6px`（溢出容器约 `200px`），导致 `发布时间` 截断为 `2026-11-1...`、`下线时间` 列完全挤出首屏。
2. **[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L327) 浮层菜单忽略 `Esc`**：点击「批量操作」展开 `#popMenu` 后按 `Esc` 无法关闭（`common.js:105-106` 仅处理模态框与抽屉）。
3. **[文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L138) 原型空按钮**：点击「相关文章 → 设置」无任何反馈。

---

## 三、Top 5 高优问题（首轮重点修复范围）

### 1. [P0] 审核留痕时间轴失真且「批量通过」残留直接发布状态
- **定位**：[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L115)、[L144](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L144)、[L160](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L160)、[L211-L228](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L211-L228)、[L251-L265](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L251-L265)
- **问题**：
  1. `finish()` 直接用审核时间覆写 `r.at`，导致「已处理」抽屉把审核时间错标为“提交于”，且「审核记录」时间轴不追加本次通过/驳回节点与审核意见；
  2. 「批量通过」弹窗未重置 `bmPub` 单选，上次选过「直接发布」后下次打开仍默认直发；
  3. `future()` 只检查 `发布时间`，漏判弹窗公告的 `开始时间`（未来时间被当成立即发布），且定时稿件按钮仍称「通过并发布」。
- **修改方案**：
  - 为每条内容独立保存 `sub`（原提交时间）与 `logs[]`，在 `finish()` 中追加本次审核动作、操作人、时间、意见与版本号；
  - 每次 `openBatch('pass')` 重置默认选中 `bmPub[value="0"]`（「进入待发布」）；若用户勾选「直接发布」，动态提示其中包含的定时发布与修改稿条数；
  - `future()` 同时兼容 `发布时间` 与 `开始时间`，命中未来时间时单条按钮文案切为「通过并定时发布」，并在已处理列表/抽屉保留「定时上线」标识。

### 2. [P0] 基础防刷存在黑白名单冲突、高危放行无确认与开关状态丢失
- **定位**：[基础防刷.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L212-L236)、[L314-L350](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L314-L350)
- **问题**：
  1. 已在白名单中的 IP 仍可点击「永久封禁」，造成同 IP 同时挂「白名单」与「永久封禁」的策略冲突；
  2. 对攻击 IP 点「解封」「加入白名单」无二次确认，误点即可放行高危攻击源并写入全局白名单；
  3. 「搜索引擎放行」开关未写回 `BOTS` 数据，增删白名单触发重绘后开关状态静默还原；增删 UA 规则后也未刷新防刷标记页「触发规则」下拉。
- **修改方案**：
  - 白名单与永久封禁强互斥：已加白 IP 点击「永久封禁」时提示「该 IP 当前在白名单中，永久封禁将同步移出白名单」，确认后双边联动；或处于白名单态时禁用封禁入口；
  - 「解封」「加入白名单」均补齐二次确认弹窗，注明全局生效范围与留痕；
  - 搜索引擎开关变更写回 `BOTS[i][3]`；白名单变更同步调用 `renderMarks()`；抽出 `syncRuleFilter()` 同步频控与 UA 规则下拉且保留当前选中值。

### 3. [P0] 文章列表推送/定时状态机漏洞与 1440px 横向溢出
- **定位**：[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L210)、[L289](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L289)、[L364-L377](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L364-L377)、[L457](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L457)、[L481](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L481)
- **问题**：
  1. 推送来源文案硬编码「推送自『签证须知』」，原文章迁移后显示失真，且查看抽屉写「推送自 ID 1086」口径不一；
  2. 推送记录下线后被批量发布跳过时，错误归因为「下线后有修改，需重新提交审核」；
  3. `days()` 截断日期忽略时分，导致当日未来时刻被误判立即发布；`republish` 未校验未来时间；
  4. `1440×900` 下 13 列表格横向溢出约 `200px`，截断 `发布时间` 并挤出 `下线时间`。
- **修改方案**：
  - 按 `byId(r.pushFrom).col` 动态渲染源栏目，抽屉同步显示「推送自『源栏目』· 原文标题」；
  - 批量发布优先判断 `r.pushFrom`，跳过原因改为「推送记录随原文章发布，不可单独操作」；
  - 改用完整时间戳比较定时发布，并让 `republish` 复用 `publishOne(r)`；
  - 紧凑化表格列排布（如合并「发布 / 下线时间」为双行时间列，或收敛点击/排序列宽），保证 `1440px` 视口 0 横向溢出且日期完整显示。

### 4. [P1] 提审锁定态漏防、已发布再编辑错乱与配置页语义误导
- **定位**：[文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L301-L332)、[站点配置-图片水印.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/站点配置-图片水印.html#L173-L186)、[防篡改监控.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L88-L89)、[L192-L196](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L192-L196)
- **问题**：
  1. 文章提审后 `lock(true)` 未禁用推送栏目/标签 chip、置顶开关与上传/设置按钮，且锁定态底栏缺少「预览」；已发布再编辑（`state=published`）提交变成「待审核」、撤回变成「草稿」，未维持「已发布 · 修改待审」与撤回还原；
  2. 站点水印「本站自定义」下点「恢复为总后台默认」仅回填参数但仍留在自定义态，保存后不跟随总后台联动；切换模式静默丢失未保存编辑；
  3. 防篡改「人工确认」弹窗对缺失文件仍提示「将当前线上文件设为新基线」，且不更新基线时仍清零未处理数并使再次巡检称「未发现新异常」。
- **修改方案**：
  - 锁定态全量禁用交互件并加禁用样式，`doneFoot` 保留「预览」；区分原状态维护「已发布 · 修改待审」并在撤回确认后恢复「已发布」；
  - 站点水印明确决策：点「恢复为总后台默认」应直接切回「跟随总后台默认」（若仅回填参数则改名「重置为默认参数」）；切模式前保留草稿或弹未保存提醒；
  - 防篡改按类型区分基线动作文案（篡改→「将当前线上文件设为新基线」、新增→「将该文件纳入基线（谨慎）」、缺失→「从基线移除该文件」）；未更新基线时复检应复现或标「待基线对齐」。

### 5. [P1] 全站术语混用、高危态缺失与对比度/键盘可访问性不达标
- **定位**：全站 13 页 + [common.js](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/common.js#L48-L109) + [styles.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/styles.css) + [security.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/security.css)
- **问题**：
  1. 术语不统一（见下文第四节对照表）；
  2. 多处高危操作缺红色危险样式或确认：删除非法文件（[防篡改监控.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L76)）、批量驳回主按钮（[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L124)）、批量停用及停用「阻断提交」词条（[敏感词库管理.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L223-L234)）；
  3. `common.js` 弹窗按钮、开关、芯片大量用 `div/span` 导致无法 Tab 聚焦，`Esc` 关不掉 `.pop-menu.show`，Toast 缺 `role="status"`；且 4 组文字色值对比度低于 WCAG AA `4.5:1`。
- **修改方案**：
  - 按第四节术语表全站统一文案；
  - 高危确认按钮统一 `.btn.danger` + 明确动词对象（如「确认删除」「确认驳回」「确认停用」）；
  - 关键交互控件改原生 `<button>` 或补 `role/tabindex/keydown`，`Esc` 同步关闭 `.pop-menu.show`；
  - 同步落盘第二节对比度色值修复清单。

---

## 四、全局交互规范与术语统一标准

### 1. 跨页交互规范（已确认：统一以「文章系统-列表」为准）

| 规范项 | 统一标准 | 涉及改造点 |
| --- | --- | --- |
| **列表批量操作** | 统一采用「文章系统-列表」顶部「批量操作」下拉菜单形态（或与其一致的选中计数 + 动作收口），**未勾选时置灰或点击明确提示「请先勾选需要操作的数据」**，勾选后显示已选数量并支持一键清空 | 对齐 [文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L77)、[敏感词库管理.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L53-L56)、[资源库.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L41) |
| **浮层与键盘退出** | 按 `Esc` 关闭最顶层打开的弹窗、抽屉或 `.pop-menu` 下拉菜单 | 在 [common.js](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/common.js#L105-L106) 补 `.pop-menu.show` 关闭逻辑 |
| **高危操作分级** | 不可逆或直接改变线上暴露面的操作（删除、永久封禁、解封、加白、停用阻断词、批量驳回、重置密钥）必须二次确认，确认按钮用红色 `.btn.danger` 并命名具体动作 | 覆盖内容审核、敏感词库、防篡改、基础防刷、资源库、管理角色 |
| **筛选与空状态** | 所有日期区间框补前缀标签（如「发布日期 / 提交日期 / 审核日期」）；筛选栏统一提供「重置」；空态提供「清空筛选」快捷入口；关键词输入框统一支持回车查询 | 覆盖文章列表、内容审核、敏感词命中日志、防篡改、资源库、基础防刷 |

### 2. 全站术语统一对照表

| 概念 | 当前混用情况（含定位） | 建议统一口径 |
| --- | --- | --- |
| 新建主按钮 | 「添加数据」（[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L76)）、「添加文章」（[文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L61)）、「新增」（[管理角色.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L45)） | **新增 + 对象**（如「新增文章」「新增角色」） |
| 文章正文 | 「详细内容」（[文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L110)、[敏感词命中日志.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L52)）、「内容」（[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L211)） | **正文** |
| 定时状态与动作 | 「定时…上线」「定时发布」「定时上线」（[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L291)、[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L194)） | 状态统一 **定时上线**，审核动作统一 **通过并定时发布** |
| 账号称谓 | 同页混用「账户」（[管理角色.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L35)）与「账号」（[L124](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L124)） | **账号** |
| 审核与敏感词 | 「基本信息 / 基础信息」「敏感词 / 敏感词命中」「阻断词 / 阻断提交」「审核通过 / 通过」（[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L61)、[文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L309)） | **基础信息 / 敏感词命中 / 阻断提交 / 通过** |
| 内容模型 | 「全部模型 / 模型」（[敏感词命中日志.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L24)） | **全部内容模型 / 内容模型** |
| 防篡改动作 | 行内「恢复」vs 弹窗「恢复为发布版本」；缺失文件「覆盖」（[防篡改监控.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L145-L180)） | 统一 **恢复为发布版本**；缺失文件用 **重新恢复** |
| 巡检来源 | 「外部防篡改工具 / FIM」（[告警设置.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L37)）vs「CMS 巡检」（[防篡改监控.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L21)） | **CMS 定时巡检 / 外部 FIM 推送** |
| 防刷处置与启停 | 「超限处理 / 命中处置 / 处理状态」「已开启·已关闭 / 已启用·已停用」（[基础防刷.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L38-L251)） | **超限处置 / 命中处置 / 处置状态**；启停统一 **已启用 / 已停用** |
| 水印与品牌 | 「添加水印 / 加水印」「LOGO / Logo」（[资源库.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L29)、[系统配置-图片水印.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/系统配置-图片水印.html#L55)） | **添加水印 / 已加水印**、**Logo** |
| 分页与空值 | `20 / page`、`Go to`、`-` 与 `—` 混用（[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L112)） | 中文 **20 条/页**、**跳至 _ 页**；空值统一 **—** |

---

## 五、逐页交互与文案审核明细（全部 13 页 + 全局壳）

### 1. 全局外壳与原型首页（`app.js` / `common.js` / `原型首页.html`）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| P1 | [app.js](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/app.js#L84-L99) | 交互/文案 | 顶栏当前站点与「超级管理员」呈可点击下拉形态但无响应；侧栏「工作台」与顶栏「原型导航」重复且点击后脱离主壳 | 站点与管理员改为纯只读徽标或补切换弹层；去掉侧栏「工作台」或让首页接入主壳 |
| P1 | [common.js](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/common.js#L48-L109) | 交互 | 确认弹窗按钮、开关、芯片用 `div/span` 无键盘可达性；`Esc` 无法关闭 `.pop-menu.show`；Toast 缺 `role="status"` / `aria-live` | 改原生 `<button>` 或补 `tabindex/role`；`Esc` 同步关闭 `.pop-menu.show`；Toast 补无障碍播报属性 |
| P2 | [原型首页.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/原型首页.html#L10-L44) | 交互/文案 | 未加载 `app.js` 与主壳视觉割裂；「二期」卡片混排系统管理与站点后台 6 项，打破分栏维度；副标题硬编码具体日期 | 二期卡片内补「系统管理 / 站点后台」小分组标签；日期改为版本/阶段说明 |

### 2. 文章系统 · 列表（[文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| **P0** | [L289](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L289)、[L481](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L481) | 逻辑 | 推送来源硬编码「推送自『签证须知』」，原文章迁移栏目后失真；抽屉内写「推送自 ID 1086」口径不统一 | 按 `byId(r.pushFrom).col` 动态读取源栏目，抽屉同步显示源栏目 + 原文标题 |
| **P0** | [L376-L377](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L376-L377) | 逻辑 | 推送记录下线后被批量发布跳过时，错误归因为「下线后有修改，需重新提交审核」 | 优先判定 `r.pushFrom`，原因改为「推送记录随原文章发布，不可单独操作」 |
| **P0** | 1440px 实测 | 布局 | 13 列表格总宽 `1150.6px`，横向溢出约 `200px`，`发布时间` 截断、`下线时间` 挤出视口 | 合并发布/下线时间为双行时间列或收窄低频列宽，消除 1440px 横向溢出 |
| P1 | [L210](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L210)、[L364](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L364)、[L457](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L457) | 逻辑 | `days()` 截断日期忽略时分，当日未来时刻误判立即发布；`republish` 未判未来时间 | 改为完整时间戳比较；`republish` 统一复用 `publishOne(r)` |
| P1 | [L213-L216](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L213-L216)、[L281-L283](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L281-L283) | 逻辑/交互 | 时效筛选 `6m/1y/3y` 未限定 `published`（混入已下线/驳回）；日期框无标签且缺少「重置」按钮 | 时效仅筛 `status === 'published'`；加「发布日期」前缀与「重置」，空态加「清空筛选」 |
| P1 | [L484-L487](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L484-L487) | 逻辑 | 「查看」抽屉内审核记录缺失驳回节点、驳回意见、发布/下线节点与版本号（不符规划 1.8） | 按文章状态补齐完整审核时间轴（含操作人、时间、意见、版本号） |
| P1 | [L110-L115](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L110-L115) | 交互/文案 | 分页按钮与跳页框为死控件，且混杂英文 `20 / page`、`Go to` | 改为「20 条/页」「跳至 _ 页」，补齐分页交互或标注演示态 |
| P2 | [L77](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L77)、[L259-L267](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L259-L267)、[L327](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L327) | 交互 | 未勾选仍可展开「批量操作」；`Esc` 关不掉 `#popMenu`；已驳回行点「更多」仅显「暂无可用操作」 | 未勾选禁用或点击提示先选数据；补 `Esc` 关闭；已驳回行隐藏「更多」或提供「修改重提」 |
| P2 | [L191-L192](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L191-L192)、[L298](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L298) | 交互 | 左侧栏目树点击异模型栏目（「资料下载」「首页弹窗」）直接空表无说明；排序输入框输入非法值直接变 0 | 异模型节点灰显并标注所属系统或跳转提示；排序改 `type="number" min="0"`，点「保存排序」统一提交 |
| P2 | [L76](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L76)、[L82](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L82)、[L291](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html#L291) | 文案 | 「添加数据」研发腔；「所有发布状态」不准确（含草稿/待审核）；空值 `-`/`—` 与定时文案不统一 | 改为「新增文章」「全部状态」，统一「定时上线」与 `—` |

### 3. 文章系统 · 新增编辑（[文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| P1 | [L301-L304](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L301-L304) | 交互 | 提交审核后 `lock(true)` 仅禁用原生输入项，推送栏目/标签 chip（L86/136）、置顶开关（L130）、上传/设置按钮（L96-104/138）仍可点击，且锁定态缺「预览」 | 锁定态全量禁用交互控件并加视觉禁用态；`doneFoot` 保留「预览」按钮 |
| P1 | [L324-L332](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L324-L332) | 逻辑 | 已发布再编辑（`state=published`）提交后标为「待审核」而非「已发布 · 修改待审」；撤回后强行变「草稿」而非恢复「已发布」 | 区分原始状态：已发布改稿提交标「已发布 · 修改待审」，撤回二次确认后恢复「已发布」 |
| P1 | [L261-L283](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L261-L283) | 逻辑 | 增删关键字不触发「内容已修改，请重新检测」；`kwInput` 未回车文本被 `scan()` 忽略；在「扩展属性/审核记录」Tab 点提交时报错聚焦于隐藏面板 | 关键字变动与失焦同步纳入检测及脏状态；校验失败自动切回「基础信息」Tab 并滚动定位 |
| P2 | [L238-L244](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L238-L244)、[L308-L314](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L308-L314) | 交互 | 敏感词命中卡片与阻断弹窗缺「定位」按钮；正文修改后旧命中卡片仍留原样无失效视觉提示 | 命中卡片加「定位」聚焦对应字段；内容变动后旧卡片置灰并提示「内容已修改，请重新检测」 |
| P3 | [L113-L116](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L113-L116)、[L138](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L138)、[L370](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html#L370) | 交互/文案 | 富文本工具栏与相关文章「设置」为无响应占位；`state=offline` 缺「修改后需重新提审」提示 | 占位控件标注演示态；已下线态增加顶部说明条 |

### 4. 内容审核（[内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| **P0** | [L211-L217](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L211-L217)、[L228](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L228) | 逻辑 | `finish()` 用审核时间覆盖原提交时间 `r.at`，且「审核记录」不追加本次通过/驳回节点与意见 | 独立维护 `r.sub` 与 `r.logs[]`，审核完成后追加记录并保留原提交时间 |
| **P0** | [L115](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L115)、[L251-L265](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L251-L265) | 交互 | 「批量通过」弹窗不重置 `bmPub` 单选，上次选「直接发布」后下次默认仍直发，极易误发 | 每次 `openBatch('pass')` 重置默认选中「进入待发布」，选直发时提示含定时/修改稿条数 |
| P1 | [L100](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L100)、[L144](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L144)、[L160](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L160)、[L194](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L194) | 逻辑/文案 | `future()` 漏判弹窗公告 `开始时间`；定时稿件按钮仍写「通过并发布」；进入「已处理」后丢失定时标识 | 兼容 `发布时间/开始时间`，定时稿件按钮改「通过并定时发布」，列表/抽屉保留「定时上线」标签 |
| P1 | [L40](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L40)、[L157](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L157)、[L162](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L162) | 逻辑 | 「已处理」列表日期筛选混用审核时间（初始数据）与提交时间（新处理数据），且日期框无字段说明 | 明确待审按提交日期、已处理按审核日期筛选，并加前缀标签 |
| P2 | [L124](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L124)、[L236-L241](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L236-L241)、[L274](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html#L274) | 交互 | 单条「通过并发布」无确认；批量驳回主按钮用 `.btn.primary`；批量直发 Toast 仅写「已通过 N 条」；`#fKey` 不支持回车 | 含敏感词/修改稿的「通过并发布」加确认；批量驳回改 `.btn.danger`「确认驳回」；修正 Toast 并绑定回车 |

### 5. 管理角色（[管理角色.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| P1 | [L105](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L105)、[L121](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L121) | 逻辑 | 点「新增」跳过 `dirty()` 拦截直接丢弃当前修改，且未保存即写入 `roles`，切走后残留僵尸「新角色」 | 新增前先判 `dirty()`；新建角色先存草稿态，点击「保存」后再正式入列 |
| P2 | [L37](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L37)、[L61-L83](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L61-L83)、[L129-L133](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/管理角色.html#L129-L133) | 交互/安全 | 未校验角色重名；未展示绑定人数导致删时才报错；内置角色无标签；`r.name/desc` 未 `UI.esc()` 转义；未保存无状态提示 | 校验重名；左侧展示「X 人」与「内置」徽标；转义名称描述；脏状态高亮保存按钮 |

### 6. 敏感词库管理（[敏感词库管理.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| P1 | [L115-L116](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L115-L116)、[L242-L249](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L242-L249) | 交互/逻辑 | 批量导入拖拽区无点击响应、写死已解析文件；导入后仅弹静态结果，列表与统计卡片未更新 | 补文件选择/重选交互，导入后同步写入列表并刷新顶部指标卡片 |
| P1 | [L184-L186](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L184-L186) | 交互 | 分页按钮（上一页 / 2 / 63 / 下一页）全为死按钮无响应 | 接通分页切换或标注演示示例态 |
| P1 | [L223](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L223)、[L234](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L234) | 交互/逻辑 | 批量停用及单条停用「阻断提交」词条均无二次确认，误点将直接放行高危内容 | 批量停用及停用阻断词增加二次确认弹窗，提示「停用后提交内容将不再拦截该词」 |
| P2 | [L53-L56](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L53-L56)、[L201-L211](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html#L201-L211) | 交互/逻辑 | 批量操作形态与文章列表不统一且未选时未置灰，「批量删除」用 `.btn.ghost`；判重 `norm()` 未剔除标点符号 | 批量交互对齐文章列表下拉规范，删除改危险态；判重正则过滤符号并同步报错文案 |

### 7. 敏感词命中日志（[敏感词命中日志.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| P2 | [L21](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L21)、[L67](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L67) | 交互/逻辑 | 操作人用全等匹配（`===`）搜姓氏无结果；未校验开始日期晚于结束日期 | 操作人改为 `indexOf` 模糊匹配；日期倒挂时给行内/Toast 错误提示 |
| P2 | [L39](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L39)、[L72](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词命中日志.html#L72) | 交互 | 缺分页与命中「原文片段」高亮查看；仅文章系统标题可跳转，下载/公告无查看入口 | 补分页及详情抽屉（含高亮命中上下文），统一三类内容模型跳转入口 |

### 8. 防篡改监控（[防篡改监控.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| P1 | [L88-L89](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L88-L89)、[L192-L196](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L192-L196) | 逻辑/文案 | 人工确认弹窗对「缺失」文件仍写「将当前线上文件设为新基线」；不更新基线却清零未处理数且复检称「未发现新异常」 | 缺失改「从基线移除该文件」、新增改「纳入基线（谨慎）」；不更新基线时复检复现或标「待基线对齐」 |
| P1 | [L76](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L76)、[L145](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L145)、[L174](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L174) | 交互 | 非法新增文件的「删除文件」在行内与差异弹窗均用普通/主按钮（`.btn.primary`），缺少红色危险警示 | 行内改红色危险链接，`diffModal` 按动作类型切换 `.btn.danger`「确认删除」 |
| P2 | [L19-L42](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L19-L42)、[L122-L128](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L122-L128)、[L180](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L180)、[L203-L204](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html#L203-L204) | 交互/文案 | 异常列表缺「文件路径」搜索；缺失恢复弹窗误称「覆盖」；概览 12 站与基线表 5 站、筛选 3 站不一致；巡检后未刷新各站最近巡检时间 | 补文件路径关键词筛选；缺失改「重新恢复」；对齐站点数并在立即巡检后同步刷新时间戳 |

### 9. 告警设置（[告警设置.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| P1 | [L59](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L59)、[L112-L117](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L112-L117) | 逻辑 | 切至「接入外部防篡改工具」后（CMS 不再巡检），「巡检失败」事件仍勾选可见 | 外部模式下置灰/隐藏「巡检失败」并注明仅 CMS 定时巡检生效 |
| P2 | [L47](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L47)、[L87-L90](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L87-L90)、[L118-L134](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/告警设置.html#L118-L134) | 交互/文案 | 复制仅弹 Toast 未写剪贴板；重置密钥立即生效与表单需「保存」混用无说明；缺 Webhook 验签头说明；测试告警未指明渠道也未写入「最近通知」 | 接入 `navigator.clipboard.writeText`；提示「重置立即生效，无需保存」；补签名规范说明；测试后写入「最近通知」且支持点击跳转异常页 |

*(已复核：[security.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/security.css#L2) 已声明 `[hidden] { display: none !important; }`，外部配置区 `[data-mode="ext"]` 切换显隐正常，无泄漏问题。)*

### 10. 图片水印配置（[系统配置-图片水印.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/系统配置-图片水印.html) / [站点配置-图片水印.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/站点配置-图片水印.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| P1 | [站点配置 L173-L186](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/站点配置-图片水印.html#L173-L186) | 逻辑/文案 | 「本站自定义」下点「恢复为总后台默认」仅回填参数但仍留在自定义态，保存后不随总后台联动；切换模式静默丢失未保存编辑 | 明确交互：点击切回「跟随总后台默认」（或更名「重置为默认参数」）；切换模式保留草稿或提示未保存变更 |
| P1 | [系统配置 L158-L161](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/系统配置-图片水印.html#L158-L161) | 逻辑 | （两页均存在）保存缺少表单校验：文字水印可空、最小尺寸可填负数/0/空、启用状态可取消全部「应用于」场景 | 校验文字非空、最小尺寸正整数（注明 `0` 为不限制）、启用态至少勾选一项应用场景 |
| P2 | [系统配置 L55-L70](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/系统配置-图片水印.html#L55-L70) | 交互 | （两页均存在）图片水印上传/选库为静态 Toast、预览始终显示 `LOGO`；只读「自动豁免」复用可点 `.chip-select` 外观 | 支持示例 Logo 预览切换；只读豁免改为纯静态信息标签去除可点击暗示 |

### 11. 资源库（[资源库.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| P1 | [L44](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L44)、[L68](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L68)、[L230-L235](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L230-L235) | 交互 | 目录面包屑无事件、「创建目录」仅弹 Toast 不入列表、上传区无选文件/拖拽事件（3 个模拟文件传完后无法再传） | 补齐目录/上传模拟闭环或明确标注静态演示态 |
| P1 | [L193-L199](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L193-L199)、[L210](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L210)、[L226](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L226) | 逻辑 | 批量加水印勾选「仍为这些图片添加水印」无权限校验即可覆盖他人手动跳过的公章图；删除高引用资源仅报数字不列引用文章 | 强制覆盖校验「跳过水印」权限并警示公章遮挡风险；删除弹窗列出被引用文章清单或禁止删被引用图 |
| P2 | [L27](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L27)、[L46](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L46)、[L218](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html#L218) | 交互/逻辑 | 名称搜索不支持回车且不忽略大小写；批量交互未与文章列表对齐；预览水印写死「景云信息发布」与站点默认不一致 | 支持回车与忽略大小写；批量操作对齐文章列表规范；预览读取当前站点配置 |

### 12. 基础防刷（[基础防刷.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html)）

| 优先级 | 位置 | 类别 | 问题现象 | 修改建议 / 替换文案 |
| :-: | --- | :-: | --- | --- |
| **P0** | [L236](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L236)、[L345-L350](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L345-L350) | 逻辑 | 已加白名单 IP 仍可点「永久封禁」，造成同 IP 同时挂「白名单」与「永久封禁」策略冲突 | 二者互斥：永久封禁前提示并移出白名单，或在白名单态禁用永久封禁 |
| **P0** | [L339-L344](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L339-L344) | 交互 | 「解封」「加入白名单」无二次确认，误点即可将永久封禁攻击 IP 加入全局白名单 | 均补齐二次确认弹窗，注明影响范围与操作留痕 |
| P1 | [L224](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L224)、[L314-L320](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L314-L320) | 逻辑 | 「搜索引擎放行」开关未写回 `BOTS` 数据，增删白名单触发重绘后开关状态静默还原；白名单新增未刷新标记页徽标 | 写回 `BOTS[i][3]` 并在白名单保存后调用 `renderMarks()` |
| P1 | [L212](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L212)、[L299-L307](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L299-L307) | 逻辑 | 增删改 UA 规则后未刷新防刷标记页「触发规则」下拉，且刷新会丢失当前已选筛选项 | 抽出 `syncRuleFilter()`，在频控/UA 变更时保留当前选值并同步更新 |
| P2 | [L28](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L28)、[L86](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L86)、[L125](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L125)、[L241-L275](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L241-L275)、[L334-L349](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html#L334-L349) | 逻辑/文案 | 顶部角标漏统计「永久封禁」；「仅记录」行请求详情却显示 `403`；策略名未判重、选永久封禁无误封 NAT 风险警示；`validIp` 不支持 IPv6、`inWhite` 不支持 CIDR 匹配；永久封禁原因保存后无处查看 | 明确角标统计口径；仅记录改返回 `200`；补策略重名校验、NAT 误封提示与 IPv6/CIDR 支持；在标记行展示封禁原因 |

---

## 六、角色走查红旗（Persona Red Flags）

- **Alex（高频运营/运维）**：文章列表未勾选也能先点开「批量操作」、分页和跳页为死控件、`Esc` 关不掉行内菜单；敏感词库分页无响应、防篡改缺路径搜索、告警复制不写剪贴板，高频处理频频受阻。
- **Sam（无障碍/键盘用户）**：全局确认弹窗按钮、开关、芯片与行内「更多」均用 `div/span` 绑事件无法 Tab 聚焦，Toast 无 `aria-live` 播报，且全站辅助灰字、警告黄、危险红均低于 AA `4.5:1`。
- **内容编辑**：已驳回文章在列表点「更多」只看到「暂无可用操作」，「查看」抽屉无驳回意见；已发布改稿提交后状态误变「待审核」、撤回变「草稿」；切到「扩展属性」Tab 提交校验失败不会自动切回报错字段。
- **内容审核员**：批量通过残留上次「直接发布」单选、单条「通过并发布」无确认、漏判弹窗 `开始时间`，误发布线上事故风险高；审核完进「已处理」后看不到自己的审核节点与意见。
- **安全运维 / 站点管理员**：防刷对攻击 IP 解封/加白无确认且可与永久封禁共存，搜索引擎放行开关重绘后丢失；站点水印点「恢复为总后台默认」实为留在自定义态；资源库删图不列引用文章且强制加水印无权限校验即可覆盖公章跳过图。

---

## 七、后续修复排期与验收清单（Action Plan）

按已确认口径（**P0 优先 → 覆盖 Top 5 高优范围 → 列表批量交互统一以「文章系统-列表」为准**），建议分 4 步推进：

1. **阶段一 · P0 状态机与高危防呆收口**
   - [内容审核.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/内容审核.html)：独立保存 `sub` 与 `logs[]` 追加审核留痕；重置「批量通过」默认选项；`future()` 兼容弹窗 `开始时间` 并更新按钮文案。
   - [基础防刷.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/基础防刷.html)：白名单与永久封禁互斥；解封/加白补二次确认；写回 `BOTS` 开关状态并联动刷新标记页与规则筛选。
   - [文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html)：动态读取推送源栏目、修正推送下线批量发布跳过原因、用完整时间戳判定定时并让 `republish` 复用 `publishOne`。
2. **阶段二 · P1 锁定/配置语义与 1440px 布局修复**
   - [文章系统-列表.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-列表.html)：优化表格列宽/时间列排布消除 `1440px` 横向溢出；未勾选禁点或提示、`Esc` 关闭 `#popMenu`。
   - [文章系统-新增编辑.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/文章系统-新增编辑.html)：完善提审全量锁定（保留预览）与已发布再编辑/撤回状态机、跨 Tab 报错跳转。
   - [站点配置-图片水印.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/站点配置-图片水印.html) & [防篡改监控.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/防篡改监控.html)：修复「恢复为总后台默认」模式联动及缺失文件基线文案与复检一致性。
   - [敏感词库管理.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/敏感词库管理.html) & [资源库.html](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/资源库.html)：批量交互对齐「文章系统-列表」规范，补停用阻断词确认。
3. **阶段三 · 全站文案、危险态与对比度/无障碍达标**
   - 按第四节术语对照表统一 13 页文案；补齐高危操作 `.btn.danger`；在 [styles.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/styles.css) 与 [security.css](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/security.css) 修复 4 组低对比度色值，并为 [common.js](file:///Users/luqiang/Documents/trae_projects/Work/项目/景云搜索改版/内容安全/03_内容安全Demo/common.js) 补齐键盘可达性与 `Esc` 关闭浮层菜单。
4. **阶段四 · 复测验收**
   - 复跑 `impeccable detect --json` 确认低对比度与结构警告清零；在 `1440×900` 浏览器逐页复测上述 P0/P1 路径与 0 横向溢出。
