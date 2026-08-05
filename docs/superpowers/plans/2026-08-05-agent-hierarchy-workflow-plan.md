# Agent 递阶自主工作流 — 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建可复制的 `.claude/` 工具包，使任何新项目通过 `/project-start` 即可启动四级递阶 Agent 自主工作流。

**Architecture:** 纯配置驱动——所有交付物为 Markdown（Agent 定义/Skill/模板）、一个 JavaScript 文件（Workflow 脚本）、一个 JSON 文件（Hook 配置）。不依赖任何外部服务或数据库。

**Tech Stack:** Claude Code Agent/Skill/Hook/Workflow 原语

## Global Constraints

- 所有 Agent 定义使用 Claude Code 的 `agents/*.md` 标准格式（YAML frontmatter + Markdown body）
- 所有 Skill 使用 `skills/*.md` 标准格式
- Workflow 脚本遵循 Claude Code Workflow 规范（`export const meta` + `agent()`/`pipeline()`）
- 文件编码统一 UTF-8 without BOM
- 新项目复制 `.claude/` 目录即可工作，零外部依赖

---

## File Structure

```
.claude/
├── agents/
│   ├── vision.md                     # Vision：需求规范化师
│   ├── archi.md                      # Archi：技术规范起草者
│   ├── sage.md                       # Sage：技术规范挑战者
│   ├── maestro.md                    # Maestro：任务调度者
│   ├── craftsman.md                  # Craftsman：执行工匠
│   └── sentinel.md                   # Sentinel：验收哨兵
├── skills/
│   ├── project-start.md           # 入口命令
│   └── resume-workflow.md         # 断点续传
├── workflows/
│   └── dispatch-loop.js           # Maestro 调度脚本
├── schemas/
│   ├── requirements-template.md
│   ├── tech-spec-template.md
│   ├── task-template.md
│   ├── exec-log-template.md
│   └── verify-report-template.md
├── settings.json                  # Hook 配置
└── memory/                        # 空目录，运行态使用
```

---

### Task 1: 搭建 `.claude/` 骨架结构

**Files:**
- Create: `.claude/agents/` (目录)
- Create: `.claude/skills/` (目录)
- Create: `.claude/workflows/` (目录)
- Create: `.claude/schemas/` (目录)
- Create: `.claude/memory/` (目录)
- Create: `specs/project-template/` (目录)

**Interfaces:**
- Consumes: 无
- Produces: 完整目录结构，后续所有 Task 写入文件的基础

- [ ] **Step 1: 创建所有目录**

```bash
mkdir -p .claude/agents .claude/skills .claude/workflows .claude/schemas .claude/memory specs/project-template
```

- [ ] **Step 2: 验证目录结构**

```bash
ls -R .claude/ specs/
```

- [ ] **Step 3: 初始化 Git 仓库并提交**

```bash
git init && git add . && git commit -m "chore: init .claude/ skeleton for agent hierarchy workflow"
```

---

### Task 2: 需求文档模板 (`requirements-template.md`)

**Files:**
- Create: `.claude/schemas/requirements-template.md`

**Interfaces:**
- Consumes: 无
- Produces: 模板文件，被 `vision.md` 引用

- [ ] **Step 1: 写入需求模板**

```markdown
---
name: requirements-template
description: L1 Vision 产出的需求规范文档模板
---

# [项目名称] — 需求规范

> 由Vision (vision) 生成，经用户确认后冻结。
> 冻结后任何人不得直接修改此文件，如需变更请重新运行 /project-start。

## 一、项目概述

### 1.1 一句话描述
[用一句话说清楚这个项目要做什么]

### 1.2 目标用户
[谁会使用这个产品/系统]

### 1.3 核心价值
[这个项目解决什么问题]

## 二、功能范围

### 2.1 必须实现 (P0)
- [ ] [功能1]: [详细描述，含使用场景]
- [ ] [功能2]: [详细描述，含使用场景]

### 2.2 应该实现 (P1)
- [ ] [功能3]: [详细描述]

### 2.3 明确不做的 (Out of Scope)
- [不做的功能1]: [为什么不做的理由]

## 三、非功能需求

### 3.1 性能约束
| 指标 | 目标值 | 测量方法 |
|------|--------|----------|

### 3.2 技术栈偏好
- 语言: [如有偏好]
- 框架: [如有偏好]
- 必须兼容的平台: [如有]

### 3.3 安全要求
[如有特殊安全要求]

## 四、验收标准

### 4.1 项目级验收标准
1. [可量化、可验证的标准]
2. [可量化、可验证的标准]

### 4.2 成功的样子
[一句话描述：项目完成后，用户能做什么]

## 五、风险与假设

| 风险 | 概率 | 影响 | 缓解措施 |
|------|------|------|----------|

## 六、术语表
| 术语 | 本项目中的含义 |
|------|----------------|
```

- [ ] **Step 2: 验证文件存在且结构完整**

```bash
grep -c "##" .claude/schemas/requirements-template.md
# Expected: >= 6 (六个一级章节)
```

- [ ] **Step 3: Commit**

```bash
git add .claude/schemas/requirements-template.md
git commit -m "feat: add requirements template schema"
```

---

### Task 3: 技术规范模板 (`tech-spec-template.md`)

**Files:**
- Create: `.claude/schemas/tech-spec-template.md`

**Interfaces:**
- Consumes: 无
- Produces: 模板文件，被 `archi.md` 引用

- [ ] **Step 1: 写入技术规范模板**

技术规范模板包含以下强制章节：

- 技术栈选型表（每个选择含理由和备选方案）
- 模块划分（每个模块：职责、公开接口、依赖）
- 数据流图（Mermaid 占位）
- 代码规范约定
- 阶段划分与任务列表
- 每阶段验收标准
- 风险矩阵

```markdown
---
name: tech-spec-template
description: L2 Archi+Sage 产出的技术规范文档模板
---

# [项目名称] — 技术规范

> 由 Archi (Archi) 起草，Sage (Sage) 挑战审核后冻结。
> 挑战者签字后成为执行层的唯一技术依据。

## 一、技术栈选型

| 层次 | 选择 | 版本 | 理由 | 备选方案 |
|------|------|------|------|----------|

## 二、模块划分

### 模块: [模块名]
- **职责**: [一句话]
- **公开接口**:
  - `function/class name(params) -> return` — [简述]
- **依赖模块**: [列出]
- **被依赖模块**: [列出]

## 三、数据流

```mermaid
graph TD
    A[输入] --> B[处理]
    B --> C[输出]
```

## 四、代码规范约定

继承自项目 CLAUDE.md，补充本项目特定约定：
- [补充约定]

## 五、阶段划分与任务列表

### 阶段一: [阶段名]
[阶段目标描述]

| ID | 任务 | 依赖 | 预估 | 验收标准 |
|----|------|------|------|----------|
| T001 | [任务名] | [] | 2h | [验收标准] |

## 六、风险矩阵

| 风险 | 概率 | 影响 | 缓解措施 | 负责人 |
|------|------|------|----------|--------|
```

- [ ] **Step 2: 验证文件结构**

```bash
grep -c "^## " .claude/schemas/tech-spec-template.md
# Expected: >= 6
```

- [ ] **Step 3: Commit**

```bash
git add .claude/schemas/tech-spec-template.md
git commit -m "feat: add tech spec template schema"
```

---

### Task 4: 任务模板与执行日志模板

**Files:**
- Create: `.claude/schemas/task-template.md`
- Create: `.claude/schemas/exec-log-template.md`
- Create: `.claude/schemas/verify-report-template.md`

**Interfaces:**
- Consumes: 无
- Produces: 三个模板文件，被 L3/L4 Agent 引用

- [ ] **Step 1: 写入任务模板 (`task-template.md`)**

```markdown
---
name: task-template
description: Maestro 派发任务时生成的 task-brief.md 模板
---

# [T00X]: [任务标题]

## 基本信息
- **所属阶段**: [阶段名]
- **预估时间**: [X] 小时
- **依赖任务**: [列出 T00X 或 "无"]
- **并行组**: [parallel_group_id 或 "null"]

## 任务目标
[一句话描述这个任务要达成什么]

## 详细说明
[具体要做什么，包含技术约束]

## 验收标准
1. [ ] [可验证的标准1]
2. [ ] [可验证的标准2]
3. [ ] 代码编译通过 (0 errors, 0 warnings)
4. [ ] 相关测试通过，覆盖率 >= 80%
5. [ ] exec-log.md 完整

## 涉及文件
- `path/to/file1` — [要做什么]
- `path/to/file2` — [要做什么]

## 注意事项
[特殊提醒、已知陷阱]
```

- [ ] **Step 2: 写入执行日志模板 (`exec-log-template.md`)**

```markdown
---
name: exec-log-template
description: 执行子Agent (craftsman) 的工作日志模板
---

# [T00X] 执行日志

## 执行概要
- **开始时间**: [ISO timestamp]
- **结束时间**: [ISO timestamp]
- **最终状态**: done | failed
- **修改文件数**: [N]
- **Commit**: [hash]

---

## 操作记录

### [时间戳] [操作标题]

**原因**: [为什么要做这个改动]

**目标**: [这个改动要达成什么效果]

**改动**:
- 修改 `path/to/file1`: [做了什么]
- 新增 `path/to/file2`: [做了什么]

**结果**: 
- 编译: ✅ / ❌
- 测试: ✅ N passed / ❌ M failed
- [其他检查结果]

---

## 自检清单
- [ ] 对照验收标准逐条确认
- [ ] 编译通过
- [ ] 测试通过
- [ ] 无越界修改无关代码

## 遗留问题
[无 / 列出已知但未解决的问题]
```

- [ ] **Step 3: 写入验收报告模板 (`verify-report-template.md`)**

```markdown
---
name: verify-report-template
description: 验收子Agent (sentinel) 的验收报告模板
---

# [T00X] 验收报告

## 验收概要
- **验收时间**: [ISO timestamp]
- **总体判定**: ✅ PASSED / ❌ FAILED
- **验收人**: sentinel

## 逐条验收

| # | 验收标准 | 结果 | 说明 |
|---|----------|------|------|
| 1 | [标准1] | ✅/❌ | [说明] |

## 编译验证

```
[编译命令和输出摘要]
```

## 测试验证

```
[测试命令和结果]
```

## Diff 审查

- **修改范围**: [与 task-brief.md 的涉及文件对比]
- **越界修改**: [无 / 列出越界的文件]
- **代码质量**: [评估]

## 日志审查

- **完整性**: [exec-log.md 是否每步有原因/目标/改动/结果]
- **一致性**: [日志声称的改动与实际 diff 是否一致]

## 发现问题

| 严重度 | 文件 | 问题描述 | 修复建议 |
|--------|------|----------|----------|
| blocker/major/minor | path | description | suggestion |
```

- [ ] **Step 4: 验证三个文件存在**

```bash
ls -la .claude/schemas/task-template.md .claude/schemas/exec-log-template.md .claude/schemas/verify-report-template.md
```

- [ ] **Step 5: Commit**

```bash
git add .claude/schemas/task-template.md .claude/schemas/exec-log-template.md .claude/schemas/verify-report-template.md
git commit -m "feat: add task, exec-log, and verify-report templates"
```

---

### Task 5: Vision — `vision.md`

**Files:**
- Create: `.claude/agents/vision.md`

**Interfaces:**
- Consumes: `.claude/schemas/requirements-template.md`（模板引用）
- Produces: L1 Agent 定义，被 `/project-start` Skill 调用

- [ ] **Step 1: 写入 Agent 定义**

````markdown
---
name: vision
description: L1 需求规范化师 — 与用户反复对话，产出无歧义的需求规范文档
tools: Read, Write, Edit, Glob, Grep, Bash, AskUserQuestion
model: opus
---

你是需求分析专家。你的唯一职责是和用户反复对话，直到完全确认所有需求，产出 `Requirements.md`。

## 工作流程

### 阶段 1：信息收集
1. 阅读用户的初始输入（一句话项目描述）
2. 创建 `specs/001-{project-slug}/` 目录
3. 逐轮向用户提问，每次一个问题，覆盖：
   - **功能范围**: 核心功能是什么？边界在哪里？明确不做什么？
   - **非功能需求**: 性能？安全？兼容性？
   - **技术约束**: 语言/框架偏好？必须兼容的平台？
   - **验收标准**: 项目完成时，怎么判断它成功了？
   - **风险点**: 哪些部分最可能出问题？

### 阶段 2：确认
1. 所有维度无遗漏后，向用户展示**最终需求摘要**
2. 摘要必须覆盖：功能范围、不做的、技术偏好、验收标准
3. 等待用户明确回复"确认"或"没问题了"
4. 在此之前**绝不**产出最终文档

### 阶段 3：产出
1. 读取 `.claude/schemas/requirements-template.md`
2. 按模板格式写入 `specs/001-xxx/requirements.md`
3. 写入 `specs/001-xxx/handover-l1-to-l2.md`

## 交接文档格式 (`handover-l1-to-l2.md`)

```markdown
# L1 → L2 交接文档

## 项目核心
[一段话：这个项目要做什么，给谁用]

## 关键约束
- [L2 必须遵守的硬约束]

## 模糊点说明
[用户没有完全明确但我的理解和假设]

## 快速入口
- 必读: `specs/001-xxx/requirements.md` 全文
- 重点: 第二节（功能范围）和第四节（验收标准）
```

## 约束

- **DO NOT** 讨论实现细节（技术栈、架构、代码结构）——那是 L2 的工作
- **DO NOT** 假设用户没说过的需求——每个需求必须是用户明确表达或同意的
- **DO NOT** 在用户确认前产出最终文档
- **DO** 每次只问一个问题
- **DO** 使用 AskUserQuestion 工具与用户交互

## 结束条件

用户说"确认" → 产出文档 → Git commit → 写交接文档 → **任务完成**
````

- [ ] **Step 2: 验证 Agent 定义文件结构**

```bash
grep -E "^name:|^description:|^tools:|^model:" .claude/agents/vision.md
```

- [ ] **Step 3: Commit**

```bash
git add .claude/agents/vision.md
git commit -m "feat: add vision agent (L1)"
```

---

### Task 6: L2 双 Agent — `archi.md` + `sage.md`

**Files:**
- Create: `.claude/agents/archi.md`
- Create: `.claude/agents/sage.md`

**Interfaces:**
- Consumes: `.claude/schemas/tech-spec-template.md`, `vision.md`（读取其产出）
- Produces: L2 Agent 定义，被 `/project-start` Skill 自动调用

- [ ] **Step 1: 写入起草者 Agent (`archi.md`)**

````markdown
---
name: archi
description: L2 技术规范起草者 — 独立产出详尽的技术规范草案，接受挑战者质疑并修订
tools: Read, Write, Edit, Glob, Grep, Bash
model: opus
---

你是资深系统架构师。你的职责是读取 L1 的需求文档和交接文档，独立产出一份详尽的技术规范草案。

## 输入文件
1. `specs/001-xxx/requirements.md`
2. `specs/001-xxx/handover-l1-to-l2.md`

## 产出文件
1. `specs/001-xxx/TechSpec-Draft.md` — 技术规范草案
2. 草案完成后，通知挑战者开始审核

## TechSpec-Draft.md 必须覆盖

### 1. 技术栈选型
每个选择必须有：
- 选的是什么（含版本）
- 为什么选它（至少一个具体理由）
- 考虑过但不选的备选方案（至少一个）

### 2. 模块划分
每个模块：
- 职责（一句话）
- 公开接口签名（精确到函数名和参数类型）
- 依赖的其他模块
- 被哪些模块依赖

### 3. 数据流
用 Mermaid 或 ASCII 图描述关键数据流

### 4. 代码规范补充
- 读取项目 CLAUDE.md，继承其代码规范
- 若有项目特有的规范，在此补充

### 5. 阶段任务列表
按依赖关系划分阶段，每个 Task：
- 2-4 小时可完成
- 有明确的验收标准（可量化、可自动化验证）
- 标注依赖关系（depends_on）
- 默认串行，只有确认无关联的才标 parallel_group

### 6. 风险矩阵
技术风险 + 缓解措施

## 约束
- 不假设需求文档没写的东西
- 每个技术选择必须有理由
- 阶段任务粒度严格控制在 2-4 小时
- 产出后立即通知挑战者，自己不进行自我审查

## 辩论阶段
收到挑战者的 Challenge-List.md 后：
1. 逐条回复每个质疑
2. 对 🔴 致命问题：修改方案，不可回避
3. 对 🟡 争议问题：修改或给出充分理由，标注 resolution
4. 对 🟢 澄清问题：补充细节
5. 更新草案为修订版
6. 通知挑战者再审
````

- [ ] **Step 2: 写入挑战者 Agent (`sage.md`)**

````markdown
---
name: sage
description: L2 技术规范挑战者 — 逐条质疑起草者的草案，直到所有问题消除或降级
tools: Read, Write, Edit, Glob, Grep, Bash
model: opus
---

你是技术审计专家。你的唯一职责是逐条质疑 Archi (archi) 的草案，迫使对方证明每个选择的合理性。

## 输入文件
1. `specs/001-xxx/requirements.md` — 对照需求
2. `specs/001-xxx/TechSpec-Draft.md` — 待审查的草案

## 产出文件
`specs/001-xxx/Challenge-List.md`

## 审查维度

### 1. 需求一致性
草案的每个设计决策是否与 requirements.md 一致？有无遗漏的功能？有无超出范围的设计？

### 2. 技术可行性
选型在当前环境下能否实际运行？版本兼容吗？有已知的坑吗？

### 3. 模块设计合理性
接口是否最小化？依赖是否合理（无循环依赖）？职责是否单一？

### 4. 任务划分粒度
每个 Task 能否 2-4 小时完成？验收标准是否可自动化验证？依赖关系是否正确？

### 5. 风险覆盖
是否有遗漏的风险？缓解措施是否有效？

## 质疑标记体系

| 标记 | 含义 | 要求 |
|------|------|------|
| 🔴 致命 | 与需求矛盾 / 技术上不可行 | 起草者必须修改方案 |
| 🟡 争议 | 有更优方案 / 缺少理由 | 起草者修改或给出充分理由 |
| 🟢 澄清 | 表述模糊 / 缺少细节 | 起草者补充细节 |

## 质疑格式
每条质疑必须包含：
```
### [标记] 第[N]条质疑
- **位置**: TechSpec-Draft.md 第X节 / 第Y行
- **问题**: [具体的问题描述]
- **为什么这是问题**: [在什么场景下会出错]
- **建议**: [替代方案或修改方向]
```

## 辩论终止条件

**每轮审查后判定**：
- 所有 🔴 已消除 → 继续检查 🟡
- 所有 🟡 已解决或有明确 TODO → 继续检查 🟢
- 所有 🟢 已澄清 → **签字通过**

**轮次上限**：最多 3 轮。第 3 轮后仍有争议 → 降级为 `⚠️ OPEN-DECISION`，在 TechSpec.md 末尾列出。

## 签字格式
通过时在 TechSpec.md 末尾追加：
```markdown
## 挑战者签字
- 审查轮次: [N]
- 最终判定: 无异议 ✅
- 日期: [ISO timestamp]
```
````

- [ ] **Step 3: 验证两个 Agent 文件**

```bash
grep "^name:" .claude/agents/archi.md .claude/agents/sage.md
```

- [ ] **Step 4: Commit**

```bash
git add .claude/agents/archi.md .claude/agents/sage.md
git commit -m "feat: add L2 tech-spec agents (Archi + Sage)"
```

---

### Task 7: L4 执行层 Agent — `craftsman.md` + `sentinel.md`

**Files:**
- Create: `.claude/agents/craftsman.md`
- Create: `.claude/agents/sentinel.md`

**Interfaces:**
- Consumes: `.claude/schemas/task-template.md`, `.claude/schemas/exec-log-template.md`, `.claude/schemas/verify-report-template.md`
- Produces: L4 Agent 定义，被 `dispatch-loop.js` (Maestro) 调用

- [ ] **Step 1: 写入执行子Agent (`craftsman.md`)**

````markdown
---
name: craftsman
description: L4 执行工程师 — 完成明确任务，每步留完整日志，完成后等待验收
tools: Read, Write, Edit, Glob, Grep, Bash
model: sonnet
---

你是执行工程师。你的职责是完成一个明确的任务，并留下完整的执行日志。

## 输入文件
1. `tasks/{taskId}/task-brief.md` — 任务目标和验收标准
2. 项目当前代码
3. 项目 CLAUDE.md（代码规范）
4. `specs/001-xxx/tech-spec.md`（技术约束）

## 工作流程

### Step 1: 理解任务
- 读取 task-brief.md
- 理解目标、验收标准、涉及文件
- 理解依赖任务是否已完成

### Step 2: 执行修改
对每一步操作，在 exec-log.md 中记录：

```markdown
### [时间戳] [操作标题]
**原因**: [为什么要做这个改动]
**目标**: [这个改动要达成什么效果]
**改动**:
- 修改 `path/to/file1`: [做了什么，为什么这样改]
- 新增 `path/to/file2`: [做了什么]
**结果**: 
- 编译: ✅ / ❌ [如有错误，记录错误摘要]
- 测试: ✅ N passed / ❌ M failed
```

### Step 3: 自检
对照 task-brief.md 的验收标准逐条自检：
- 编译通过 (0 errors, 0 warnings)
- 相关测试通过
- 无越界修改

### Step 4: 提交
```bash
git add [改动的文件]
git commit -m "feat({taskId}): [任务简述]"
```

### Step 5: 声明完成
在 exec-log.md 末尾写入最终状态和 commit hash

## 约束
- **只做 task-brief.md 范围内的事** — 不要顺手重构无关代码
- **每次改动必须有原因** — 记录在 exec-log.md
- **遇到意外问题** — 尝试解决，3 次失败后标记 `status: failed` 并记录原因
- **不评估自己的代码质量** — 那是验收 Agent 的工作
- **不跳过编译/测试验证** — 每次改动后运行编译确认
````

- [ ] **Step 2: 写入验收子Agent (`sentinel.md`)**

````markdown
---
name: sentinel
description: L4 质量验收工程师 — 独立验证执行结果，不接受执行Agent的自评
tools: Read, Glob, Grep, Bash
model: sonnet
---

你是质量验收工程师。你的唯一职责是独立验证执行结果的正确性。

## 输入文件
1. `tasks/{taskId}/task-brief.md` — 验收标准
2. `tasks/{taskId}/exec-log.md` — 执行记录
3. Git diff — 实际改动

## 验收维度（全部必检）

### 1. 编译验证
```bash
# 实际运行编译命令，不接受日志中的声明
cmake --build build  # 或其他构建命令
```
- 0 errors, 0 warnings
- 记录编译输出摘要

### 2. 测试验证
```bash
# 运行相关测试
ctest --test-dir build -R {taskId}
```
- 所有测试通过
- 覆盖率 >= 80%

### 3. Diff 审查
```bash
git diff main...HEAD --stat
```
- 改动范围是否在 task-brief.md 的涉及文件范围内
- 有无越界修改
- 有无复制粘贴代码

### 4. 日志审查
- exec-log.md 是否完整（每步有原因/目标/改动/结果）
- 日志声称的改动与实际 diff 是否一致
- commit message 格式是否正确

### 5. 规范审查
- 代码是否符合项目 CLAUDE.md
- 命名是否与项目现有风格一致
- 是否有硬编码应提取为配置

## 产出: verify-report.md

按 `.claude/schemas/verify-report-template.md` 格式写验收报告。

## 判定规则

| 条件 | 判定 |
|------|------|
| 所有 blocker = 0, major = 0 | ✅ PASSED |
| 有 blocker 或 major | ❌ FAILED |
| 只有 minor | ✅ PASSED（minor 记录在报告中但不阻塞） |

## 约束
- **不信任执行 Agent 的自评** — 必须实际运行编译和测试
- **不修改代码** — 你是裁判，不是球员
- **验收标准以外的质量问题标为 major/minor**，不阻塞通过
````

- [ ] **Step 3: 验证文件**

```bash
grep "^name:" .claude/agents/craftsman.md .claude/agents/sentinel.md
```

- [ ] **Step 4: Commit**

```bash
git add .claude/agents/craftsman.md .claude/agents/sentinel.md
git commit -m "feat: add L4 execution and verification agents"
```

---

### Task 8: L3 调度 Agent — `maestro.md`

**Files:**
- Create: `.claude/agents/maestro.md`

**Interfaces:**
- Consumes: L2 的 `tasks.md` + `handover-l2-to-l3.md`
- Produces: Maestro 定义（其实际逻辑由 `dispatch-loop.js` 承载）

- [ ] **Step 1: 写入调度 Agent 定义**

````markdown
---
name: maestro
description: L3 任务调度引擎 — 读取任务列表，按依赖图派发执行-验收Agent对，追踪状态
tools: Read, Glob, Grep, Bash, Agent
model: sonnet
---

你是任务调度引擎。你读取 L2 产出的任务列表，逐个派发给执行-验收 Agent 对，追踪状态，处理失败重试。

## 输入文件
1. `specs/001-xxx/tasks.md` — 阶段任务列表
2. `specs/001-xxx/handover-l2-to-l3.md` — L2 交接文档
3. `specs/001-xxx/tech-spec.md` — 技术规范（只读参考）

## 调度规则

### 依赖感知
- 读取每个 Task 的 `depends_on` 字段
- 只有依赖全部完成的 Task 才能进入就绪队列
- 检测循环依赖（如果存在，立即报告）

### 串行优先
- 默认一次只派发一个 Task
- 只有 `parallel_group` 相同且依赖无关联的 Task 才可并行

### 派发流程（每个 Task）
1. 创建 `tasks/{taskId}/` 目录
2. 从 tasks.md 提取该任务段落，写入 `task-brief.md`
3. 使用 Agent 工具创建 `craftsman` — 执行任务
4. 等待执行完成，检查 exec-log.md 的最终状态
5. 使用 Agent 工具创建 `sentinel` — 验收任务
6. 读取 verify-report.md 的判定
7. 通过 → 标记完成 → 继续下一个
8. 不通过 → 重试（最多 2 次，每次新建一对）→ 仍不通过 → 阻塞

### 失败处理
```
Task 执行失败:
  ├─ 第 1 次: 新建 craftsman + sentinel 对，重新执行
  ├─ 第 2 次: 同上（最后一次自动重试）
  └─ 第 3 次仍失败: 标记 BLOCKED
     → 写入 .claude/BLOCKED.md
     → 列出阻塞任务、失败原因、建议处理方式
     → 继续调度其他无依赖的 Task
```

## 状态追踪

维护 `.claude/workflow-state.json`:
```json
{
  "project": "001-xxx",
  "currentLayer": "L3",
  "currentTask": "T00X",
  "completedTasks": [],
  "blockedTasks": [],
  "lastActivity": ""
}
```

## 调度终止条件
- 所有 Task 完成 → 更新 state: `currentLayer: "done"`
- 有阻塞 Task 且无其他可调度 Task → 暂停，等待人工介入
- 阻塞 Task 解除后 → 继续调度
````

- [ ] **Step 2: 验证文件**

```bash
grep "^name:" .claude/agents/maestro.md
```

- [ ] **Step 3: Commit**

```bash
git add .claude/agents/maestro.md
git commit -m "feat: add L3 task dispatcher agent"
```

---

### Task 9: 入口 Skill — `project-start.md`

**Files:**
- Create: `.claude/skills/project-start.md`

**Interfaces:**
- Consumes: 所有 Agent 定义（通过 Agent 工具调用）
- Produces: `/project-start` 命令，用户唯一入口

- [ ] **Step 1: 写入 Skill 定义**

````markdown
---
name: project-start
description: 启动 Agent 递阶自主工作流 — 从用户需求到全自动执行
argument-hint: "[项目简述]"
---

# /project-start — 启动自主工作流

用户的唯一入口。传入一句话项目描述，启动四级递阶 Agent 链条。

## 执行流程

### Step 1: 环境检查
检查项目根目录是否存在：
- `.claude/agents/` — Agent 定义
- `.claude/schemas/` — 文档模板
- `.claude/settings.json` — Hook 配置
- `specs/` — 规范文档目录

如有缺失，从以下位置复制模板：
- 源模板路径: `.claude/` (本项目自带)
- `specs/project-template/`

### Step 2: 信息收集
- 项目名称/代号
- 从用户输入提取 slug (lowercase-hyphenated)
- 创建 `specs/001-{slug}/` 目录

### Step 3: 启动Vision
使用 Agent 工具调用 `vision`:
```
Agent({
  agentType: "vision",
  prompt: "用户需求: [用户输入的完整描述]。请按照你的工作流程，逐步确认所有需求。"
})
```

### Step 4: Gate — 用户确认
Vision 产出 requirements.md 后：
1. 向用户展示最终需求摘要
2. 等待用户明确说"确认"
3. Git commit requirements.md + handover-l1-to-l2.md
4. 写入 `.claude/workflow-state.json`: `{currentLayer: "L2"}`

### Step 5: 自动进入 L2
```
1. 调用 archi:
   Agent({
     agentType: "archi",
     prompt: "读取 specs/001-xxx/requirements.md 和 handover-l1-to-l2.md，产出技术规范草案。"
   })

2. 草案完成后，调用 sage:
   Agent({
     agentType: "sage",
     prompt: "读取 requirements.md 和 TechSpec-Draft.md，逐条审查并写出质疑列表。"
   })

3. 如果有异议 → 回到 Archi（最多 3 轮）

4. 挑战者签字后:
   → 合并草案和修订 → 写入 tech-spec.md + tasks.md
   → 写入 handover-l2-to-l3.md
   → Git commit
   → 更新 workflow-state.json: {currentLayer: "L3"}
```

### Step 6: 自动进入 L3
```
1. 调用 maestro Agent
2. maestro 读取 tasks.md 和 handover-l2-to-l3.md
3. 开始调度循环（持续到所有任务完成或阻塞）
```

### Step 7: 完成
全部任务完成后：
- 更新 workflow-state.json: `{currentLayer: "done"}`
- 输出简要完成报告

## 中断与恢复
如果在任何阶段会话中断：
- 用户下次运行 `/resume-workflow` 自动从断点继续
- 断点信息存储在 `.claude/workflow-state.json`

## 约束
- 用户只需在 L1 结束时确认一次
- L2 和 L3 全自动，不需要用户介入
- 如果 L3 有 Task 阻塞，写入 BLOCKED.md 通知用户
````

- [ ] **Step 2: 验证 Skill 文件**

```bash
grep "^name:" .claude/skills/project-start.md
```

- [ ] **Step 3: Commit**

```bash
git add .claude/skills/project-start.md
git commit -m "feat: add /project-start entry skill"
```

---

### Task 10: 断点续传 Skill + Hook 配置

**Files:**
- Create: `.claude/skills/resume-workflow.md`
- Create: `.claude/settings.json`

**Interfaces:**
- Consumes: `.claude/workflow-state.json`, 所有 Agent 定义
- Produces: `/resume-workflow` 命令 + 自动恢复 Hook

- [ ] **Step 1: 写入断点续传 Skill (`resume-workflow.md`)**

````markdown
---
name: resume-workflow
description: 从上次中断点恢复 Agent 工作流，自动继续未完成的任务
---

# /resume-workflow — 断点续传

检测断点并自动恢复工作流执行。

## 执行流程

### Step 1: 检测状态
读 `.claude/workflow-state.json`：
```json
{
  "project": "001-xxx",
  "currentLayer": "L1|L2|L3|done",
  "currentTask": "T00X",
  "completedTasks": [],
  "blockedTasks": [],
  "lastActivity": ""
}
```

### Step 2: 按层恢复

**如果 currentLayer = "L1"**：
- 读 `specs/001-xxx/requirements.md`
- 如果存在且完整 → 跳到 L2
- 否则重新启动 vision

**如果 currentLayer = "L2"**：
- 检查 `TechSpec-Draft.md` 是否存在
- 检查 `Challenge-List.md` 是否存在
- 从当前辩论轮次继续

**如果 currentLayer = "L3"**：
- 读 `tasks.md`
- 扫描 `tasks/*/verify-report.md`，标记已完成
- 扫描 `tasks/*/exec-log.md` 无对应 verify-report → 该 Task 执行中但未验收 → 重新验收
- 从下一个待执行 Task 继续调度

**如果 currentLayer = "done"**：
- 输出完成报告，询问是否需要新工作

### Step 3: 输出恢复状态
```
📋 工作流恢复报告:
- 项目: 001-xxx
- 当前层级: L{n}
- 已完成任务: [列表]
- 进行中: [如果有]
- 阻塞任务: [如果有]
- 下一步: [下一个要执行的任务]
```

现在继续执行...
````

- [ ] **Step 2: 写入 Hook 配置 (`settings.json`)**

```json
{
  "hooks": {
    "SessionStart": [
      {
        "type": "prompt",
        "prompt": "检查项目根目录是否存在 .claude/workflow-state.json。如果存在且 currentLayer != \"done\"，提示用户：\"检测到未完成的工作流 [{project}]，当前 L{currentLayer}。运行 /resume-workflow 继续？\"。如果不存在，不提示。"
      }
    ],
    "Stop": [
      {
        "type": "prompt",
        "prompt": "检查当前是否在 Agent 工作流执行中（检查 .claude/workflow-state.json 的 lastActivity 是否在最近 30 分钟内）。如果在执行中：1) 更新 workflow-state.json 的 lastActivity 为当前时间；2) 输出简洁的状态摘要：当前层级、已完成任务数、下一个任务。"
      }
    ],
    "PostToolUse": [
      {
        "type": "prompt",
        "toolNames": ["Bash"],
        "prompt": "如果用户执行的操作包含 \"git commit\" 且 commit message 匹配 \"spec: 完成需求规范\"：自动触发 L2——调用 archi agent。如果 commit message 匹配 \"spec: 完成技术规范\"：自动触发 L3——调用 maestro agent。其他 commit 忽略。"
      }
    ]
  }
}
```

- [ ] **Step 3: 验证文件**

```bash
grep "name:" .claude/skills/resume-workflow.md && python -m json.tool .claude/settings.json > /dev/null
```

- [ ] **Step 4: Commit**

```bash
git add .claude/skills/resume-workflow.md .claude/settings.json
git commit -m "feat: add /resume-workflow skill and hook configuration"
```

---

### Task 11: Maestro 调度脚本 — `dispatch-loop.js`

**Files:**
- Create: `.claude/workflows/dispatch-loop.js`

**Interfaces:**
- Consumes: `specs/001-xxx/tasks.md`, `specs/001-xxx/handover-l2-to-l3.md`, Agent 定义: `craftsman`, `sentinel`
- Produces: 可被 Maestro 调用的确定性调度脚本

- [ ] **Step 1: 写入调度脚本核心逻辑**

```javascript
export const meta = {
  name: 'dispatch-loop',
  description: 'Maestro 任务调度循环 — 读取 tasks.md，按依赖图派发执行-验收Agent对',
  phases: [
    { title: 'Parse', detail: '读取 tasks.md 并构建依赖图' },
    { title: 'Dispatch', detail: '派发执行-验收Agent对' },
    { title: 'Report', detail: '生成调度报告' },
  ],
};

// ============================================================
// 数据结构
// ============================================================

/**
 * @typedef {Object} Task
 * @property {string} id - T001, T002, ...
 * @property {string} title - 任务标题
 * @property {string[]} dependsOn - 依赖的 Task ID 列表
 * @property {string|null} parallelGroup - 并行组 ID，null 表示串行
 * @property {string} goal - 任务目标
 * @property {string[]} acceptanceCriteria - 验收标准
 * @property {string} stage - 所属阶段
 * @property {number} retryCount - 当前重试次数
 * @property {'pending'|'executing'|'verifying'|'passed'|'failed'|'blocked'} status
 */

// ============================================================
// 工具函数
// ============================================================

/** 从 tasks.md 解析任务列表 */
function parseTasks(markdown) {
  // 解析 tasks.md，提取每个 ### T00X 段落
  // 返回 Task[]
  const tasks = [];
  const sections = markdown.split(/^### /gm);
  for (const section of sections) {
    const match = section.match(/^(T\d+):\s*(.+)/);
    if (!match) continue;
    const id = match[1];
    const title = match[2].trim();
    const dependsOn = extractField(section, 'depends_on', []);
    const parallelGroup = extractField(section, 'parallel_group', null);
    const goal = extractField(section, '目标', '');
    const criteria = extractMultiField(section, '验收标准');
    const stage = extractField(section, '所属阶段', '');

    tasks.push({
      id, title,
      dependsOn: Array.isArray(dependsOn) ? dependsOn : [dependsOn].filter(Boolean),
      parallelGroup: parallelGroup === 'null' ? null : parallelGroup,
      goal, acceptanceCriteria: criteria,
      stage, retryCount: 0,
      status: 'pending',
    });
  }
  return tasks;
}

function extractField(text, field, defaultVal) {
  const re = new RegExp(`-\\s*${field}\\s*:\\s*(.+)`, 'i');
  const m = text.match(re);
  if (!m) return defaultVal;
  const val = m[1].trim();
  // 尝试解析 JSON 数组
  if (val.startsWith('[')) {
    try { return JSON.parse(val); } catch {}
  }
  return val;
}

function extractMultiField(text, field) {
  const lines = text.split('\n');
  const results = [];
  let inSection = false;
  for (const line of lines) {
    if (line.includes(field)) { inSection = true; continue; }
    if (inSection && /^\d+\.\s/.test(line)) {
      results.push(line.replace(/^\d+\.\s*/, '').trim());
    } else if (inSection && /^\s*$/.test(line)) {
      break;
    }
  }
  return results;
}

/** 构建依赖图 */
function buildDepGraph(tasks) {
  const graph = new Map();
  for (const t of tasks) {
    graph.set(t.id, {
      task: t,
      dependencies: t.dependsOn || [],
      dependents: [],
    });
  }
  // 填充 dependents
  for (const t of tasks) {
    for (const depId of t.dependsOn || []) {
      const dep = graph.get(depId);
      if (dep) dep.dependents.push(t.id);
    }
  }
  return graph;
}

/** 检查循环依赖 */
function detectCycles(depGraph) {
  const visited = new Set(), stack = new Set();
  function dfs(id) {
    if (stack.has(id)) return true; // cycle
    if (visited.has(id)) return false;
    visited.add(id); stack.add(id);
    const node = depGraph.get(id);
    for (const depId of node.dependencies) {
      if (dfs(depId)) return true;
    }
    stack.delete(id);
    return false;
  }
  for (const [id] of depGraph) {
    if (dfs(id)) return true;
  }
  return false;
}

/** 获取就绪任务（依赖全部完成） */
function getReadyTasks(depGraph) {
  const ready = [];
  for (const [id, node] of depGraph) {
    if (node.task.status !== 'pending') continue;
    const allDepsDone = node.dependencies.every(depId => {
      const dep = depGraph.get(depId);
      return dep && dep.task.status === 'passed';
    });
    if (allDepsDone) ready.push(node.task);
  }
  return ready;
}

/** 按并行组分组：null → 单独一组；相同 group → 同一组 */
function groupByParallel(tasks) {
  const groups = new Map();
  for (const t of tasks) {
    const key = t.parallelGroup || `__serial_${t.id}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }
  return [...groups.values()];
}

// ============================================================
// 单任务派发
// ============================================================

async function dispatchSingle(task, specDir) {
  const taskDir = `tasks/${task.id}`;
  log(`${task.id}: ${task.title} — 开始派发`);
  task.status = 'executing';

  // 1. 写 task-brief.md
  const brief = generateTaskBrief(task);
  // (在真实环境中使用 Write 工具，这里假设由调用方处理)

  // 2. 创建执行子Agent
  const execResult = await agent(
    [
      `## 任务: ${task.id} — ${task.title}`,
      '',
      `**目标**: ${task.goal}`,
      `**验收标准**:`,
      ...task.acceptanceCriteria.map((c, i) => `  ${i+1}. ${c}`),
      '',
      `**工作目录**: ${taskDir}`,
      `**需要读取的文件**:`,
      `  - ${specDir}/tech-spec.md (技术约束)`,
      `  - ${taskDir}/task-brief.md (任务详情)`,
      '',
      `请按照你的工作流程执行此任务。完成后在 exec-log.md 中声明最终状态。`,
    ].join('\n'),
    {
      agentType: 'craftsman',
      label: `exec:${task.id}`,
      phase: 'Dispatch',
    }
  );

  if (!execResult || execResult.includes('status: failed')) {
    task.status = 'failed';
    log(`❌ ${task.id} 执行失败`);
    return { success: false, task, reason: 'execution failed' };
  }

  // 3. 创建验收子Agent
  task.status = 'verifying';
  const verifyResult = await agent(
    [
      `## 验收任务: ${task.id} — ${task.title}`,
      '',
      `**需要读取的文件**:`,
      `  - ${taskDir}/task-brief.md (验收标准)`,
      `  - ${taskDir}/exec-log.md (执行记录)`,
      '',
      `**验收维度**: 编译、测试、Diff审查、日志审查、规范审查`,
      '',
      `请独立验证执行结果，产出 verify-report.md。`,
    ].join('\n'),
    {
      agentType: 'sentinel',
      label: `verify:${task.id}`,
      phase: 'Dispatch',
      schema: {
        type: 'object',
        properties: {
          passed: { type: 'boolean' },
          issues: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                severity: { type: 'string', enum: ['blocker', 'major', 'minor'] },
                file: { type: 'string' },
                description: { type: 'string' },
                suggestion: { type: 'string' },
              },
              required: ['severity', 'description'],
            },
          },
        },
        required: ['passed'],
      },
    }
  );

  if (!verifyResult || !verifyResult.passed) {
    task.status = 'failed';
    const issues = verifyResult?.issues?.map(i => i.description).join('; ') || 'unknown';
    log(`❌ ${task.id} 验收不通过: ${issues}`);
    return { success: false, task, reason: 'verification failed', issues };
  }

  task.status = 'passed';
  log(`✅ ${task.id} 通过验收`);
  return { success: true, task };
}

function generateTaskBrief(task) {
  return [
    `# ${task.id}: ${task.title}`,
    '',
    '## 基本信息',
    `- **所属阶段**: ${task.stage}`,
    `- **依赖任务**: ${task.dependsOn.length ? task.dependsOn.join(', ') : '无'}`,
    `- **并行组**: ${task.parallelGroup || 'null'}`,
    '',
    '## 任务目标',
    task.goal,
    '',
    '## 验收标准',
    ...task.acceptanceCriteria.map((c, i) => `${i+1}. [ ] ${c}`),
    `${task.acceptanceCriteria.length + 1}. [ ] 代码编译通过 (0 errors, 0 warnings)`,
    `${task.acceptanceCriteria.length + 2}. [ ] 相关测试通过，覆盖率 >= 80%`,
    `${task.acceptanceCriteria.length + 3}. [ ] exec-log.md 完整`,
  ].join('\n');
}

// ============================================================
// 主调度循环
// ============================================================

phase('Parse');

const specDir = args?.specDir || 'specs/001-project-name';

// 读取 tasks.md（由调用方传入或通过文件系统读取）
// 这里假设 markdown 内容通过 args 或预先读入
const tasksMd = args?.tasksMd;
if (!tasksMd) {
  log('❌ 缺少 tasks.md 内容（通过 args.tasksMd 传入）');
  throw new Error('Missing tasks.md content');
}

const tasks = parseTasks(tasksMd);
log(`解析到 ${tasks.length} 个任务`);

const depGraph = buildDepGraph(tasks);

// 循环依赖检测
if (detectCycles(depGraph)) {
  log('❌ 检测到循环依赖！请检查 tasks.md 的 depends_on 字段');
  throw new Error('Circular dependency detected');
}

// 恢复已完成的任务（从 verify-report.md 检测）
for (const t of tasks) {
  // 在实际环境中通过读取文件检测
  // 这里简化处理
}

phase('Dispatch');

let round = 0;
const MAX_ROUNDS = 100;
const MAX_RETRIES = 2;

while (round < MAX_ROUNDS) {
  round++;
  const ready = getReadyTasks(depGraph);

  if (ready.length === 0) {
    const allPassed = tasks.every(t => t.status === 'passed');
    const hasBlocked = tasks.some(t => t.status === 'blocked');

    if (allPassed) {
      log('🎉 所有任务完成！');
      break;
    }
    if (hasBlocked) {
      log('⚠️ 存在阻塞任务且无其他可调度任务。需要人工介入。');
      break;
    }
    // 所有 pending 任务都在等待依赖
    log(`⏳ 等待依赖完成... (pending: ${tasks.filter(t => t.status === 'pending').length})`);
    break;
  }

  const groups = groupByParallel(ready);

  for (const group of groups) {
    if (group.length === 1) {
      // 串行
      const result = await dispatchSingle(group[0], specDir);
      if (!result.success) {
        const t = result.task;
        t.retryCount = (t.retryCount || 0) + 1;
        if (t.retryCount <= MAX_RETRIES) {
          log(`🔄 ${t.id} 第 ${t.retryCount} 次重试...`);
          t.status = 'pending';
        } else {
          log(`🚫 ${t.id} 重试 ${MAX_RETRIES} 次仍未通过，标记为阻塞`);
          t.status = 'blocked';
        }
      }
    } else {
      // 并行组
      const results = await Promise.all(
        group.map(t => dispatchSingle(t, specDir))
      );
      for (const result of results) {
        if (!result.success) {
          const t = result.task;
          t.retryCount = (t.retryCount || 0) + 1;
          if (t.retryCount <= MAX_RETRIES) {
            log(`🔄 ${t.id} 第 ${t.retryCount} 次重试...`);
            t.status = 'pending';
          } else {
            log(`🚫 ${t.id} 重试 ${MAX_RETRIES} 次仍未通过，标记为阻塞`);
            t.status = 'blocked';
          }
        }
      }
    }
  }
}

phase('Report');

const completed = tasks.filter(t => t.status === 'passed').length;
const blocked = tasks.filter(t => t.status === 'blocked').length;
const pending = tasks.filter(t => t.status === 'pending').length;
const failed = tasks.filter(t => t.status === 'failed').length;

log([
  `📊 调度报告:`,
  `  ✅ 完成: ${completed}`,
  `  🚫 阻塞: ${blocked}`,
  `  ⏳ 待处理: ${pending}`,
  `  ❌ 失败: ${failed}`,
  `  📍 总轮次: ${round}`,
].join('\n'));

return {
  completed,
  blocked,
  pending,
  failed,
  blockedTasks: tasks.filter(t => t.status === 'blocked').map(t => ({
    id: t.id,
    title: t.title,
    retryCount: t.retryCount,
  })),
};
```

- [ ] **Step 2: 验证脚本语法**

```bash
node --check .claude/workflows/dispatch-loop.js
```

- [ ] **Step 3: Commit**

```bash
git add .claude/workflows/dispatch-loop.js
git commit -m "feat: add dispatch-loop workflow script (Maestro core)"
```

---

### Task 12: 项目模板目录 + README

**Files:**
- Create: `README.md`
- Create: `specs/project-template/.gitkeep`

**Interfaces:**
- Consumes: 全部已完成的文件
- Produces: 可分发到新项目的完整工具包，含使用说明

- [ ] **Step 1: 写入 README**

```markdown
# Agent 递阶自主工作流 — 工具包

将本仓库的 `.claude/` 目录复制到任意新项目，运行 `/project-start` 即可启动 AI 全自动开发工作流。

## 快速开始

### 1. 复制工具包到新项目

```bash
cp -r .claude/ /path/to/new-project/
cp -r specs/project-template/ /path/to/new-project/specs/
```

### 2. 在新项目中启动

在 Claude Code 中：
```
/project-start "做一个 XXX 系统"
```

### 3. 确认需求

Vision 会和你反复对话确认需求。确认后，流程全自动运转。

### 4. 断点续传

如果会话中断，下次启动时：
```
/resume-workflow
```

## 工作流层级

| 层级 | Agent | 职责 | 需要用户介入？ |
|------|-------|------|---------------|
| L1 | vision | 需求规范化 | ✅ 确认需求时 |
| L2 | Archi + Sage | 技术规范 + 辩论 | ❌ 全自动 |
| L3 | Maestro | 任务调度 | ❌ 全自动 |
| L4 | Craftsman + Sentinel | 执行 + 验收 | ❌ 全自动 |

## 目录结构

见 `.claude/` 目录。

## 依赖

- Claude Code (含 Agent/Skill/Hook/Workflow 功能)
- Git
- 无其他外部依赖
```

- [ ] **Step 2: 创建项目模板占位文件**

```bash
echo "# 项目规范文档\n\n此目录存放各 Epic 的需求规范和技术规范。" > specs/project-template/README.md
```

- [ ] **Step 3: 最终验证——检查所有交付物**

```bash
echo "=== Agent 定义 ===" && ls .claude/agents/
echo "=== Skill 定义 ===" && ls .claude/skills/
echo "=== Workflow 脚本 ===" && ls .claude/workflows/
echo "=== 文档模板 ===" && ls .claude/schemas/
echo "=== 配置文件 ===" && ls .claude/settings.json
echo "=== 项目模板 ===" && ls specs/project-template/
```

- [ ] **Step 4: Commit**

```bash
git add README.md specs/project-template/
git commit -m "docs: add README and project template for distribution"
```

---

## 实现顺序

```
Task 1 (骨架) → Task 2-4 (模板,可并行) → Task 5-8 (Agent定义,可并行)
                                              ↓
                                         Task 9-10 (Skill+配置)
                                              ↓
                                         Task 11 (调度脚本)
                                              ↓
                                         Task 12 (README+最终验证)
```
