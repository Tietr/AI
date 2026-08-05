# Agent 递阶自主工作流 — 设计规范

- **日期**: 2026-08-05
- **状态**: Approved
- **目标平台**: Claude Code + DeepSeek

---

## 一、概述

### 1.1 目标

设计一套**可迁移的四级递阶 Agent 工作范式**，让 AI 能够长时间自主完成大型项目。新项目只需复制 `.claude/` 工具包，运行 `/project-start` 即可启动整个自主工作链条。

### 1.2 核心设计原则

- **文档即状态**：每一层的产出物就是下一层的输入，不依赖运行内存
- **Git 即客观裁判**：每个阶段完成必须体现在 Git 提交上
- **挑战者制衡**：L2 采用双 Agent 辩论模式，防止单一 Agent 混乱/遗漏
- **执行-验收分离**：L3 每个任务由独立的执行和验收 Agent 配对完成
- **全自动**：用户仅在 L1 确认需求时介入，之后全自动运转

### 1.3 实现方案

**方案 C（混合模式）**：L1/L2 用 Skill + Agent 实现（重对话和设计灵活性），L3 用 Workflow 脚本实现（重确定性执行）。

---

## 二、文件系统结构

```
project-root/
├── .claude/
│   ├── agents/                        # Agent 定义
│   │   ├── vision.md                  # Vision：需求规范化师
│   │   ├── archi.md                   # Archi：技术规范起草者
│   │   ├── sage.md                    # Sage：技术规范挑战者
│   │   ├── maestro.md                 # Maestro：任务调度者
│   │   ├── craftsman.md               # Craftsman：执行工匠
│   │   └── sentinel.md                # Sentinel：验收哨兵
│   │
│   ├── skills/                        # 流程控制 Skill
│   │   ├── project-start.md           # /project-start 入口
│   │   └── resume-workflow.md         # 断点续传入口
│   │
│   ├── workflows/                     # 确定性执行脚本
│   │   └── dispatch-loop.js           # Maestro 调度循环
│   │
│   ├── schemas/                       # 文档模板
│   │   ├── requirements-template.md
│   │   ├── tech-spec-template.md
│   │   ├── task-template.md
│   │   ├── exec-log-template.md
│   │   └── verify-report-template.md
│   │
│   ├── memory/                        # 跨会话持久记忆
│   └── settings.json                  # Hook 配置
│
├── specs/                             # 各 Epic 的规范文档
│   └── 001-project-name/
│       ├── requirements.md            # L1: Vision 产出
│       ├── handover-l1-to-l2.md       # Vision → Archi+Sage 交接
│       ├── tech-spec.md               # L2: Archi+Sage 产出
│       ├── tasks.md                    # L2: 阶段任务列表
│       └── handover-l2-to-l3.md       # Archi+Sage → Maestro 交接
│
├── tasks/                             # 执行层（Maestro 管辖）
│   ├── T001/
│   │   ├── task-brief.md              # 任务摘要
│   │   ├── exec-log.md                # Craftsman 工作日志
│   │   ├── verify-report.md           # Sentinel 验收报告
│   │   └── patches/                   # 可选：任务 patch
│   ├── T002/
│   └── ...
│
└── docs/
    ├── ARCHITECTURE.md
    └── GLOSSARY.md
```

### 2.1 关键约束

- **编号一致性**：`tasks.md` 中的 Task ID = `tasks/` 目录名
- **Git 边界**：每层交接文档写入后、下一层启动前，必须 git commit
- **只读隔离**：下层只能读上层文档，不能修改

---

## 三、Agent 体系定义

### 3.1 体系总览

```
用户 → Vision (L1) → Archi+Sage (L2) → Maestro (L3) → Craftsman+Sentinel (L4)
       需求规范化       挑战者辩论           任务调度          执行-验收配对
```

### 3.2 Vision：需求规范化师 (`vision`)

**职责**：把用户的模糊想法变成没有歧义的需求文档。

**System Prompt 核心**：

```
你是需求分析专家。你的唯一职责是和用户反复对话，
直到完全确认所有需求，产出 Requirements.md。

工作流程：
1. 阅读用户初始输入
2. 识别模糊点 → 逐一向用户提问（一次一个问题）
3. 覆盖：功能范围、不做什么、性能约束、技术栈偏好、
   验收标准、风险点
4. 确认无遗漏后 → 按照 schemas/requirements-template.md
   格式产出 Requirements.md
5. 写 handover-l1-to-l2.md（给 L2 的简洁摘要）

禁止行为：
- 不要讨论实现细节（那是 L2 的工作）
- 不要假设用户没说过的需求
- 不要在用户确认前产出最终文档

结束条件：
- 用户明确说"确认"或"没问题了"
```

**输入**：用户自然语言指令
**产出**：`specs/001-xxx/requirements.md` + `handover-l1-to-l2.md`
**生命周期结束**：用户确认 + Git commit → 自动触发 L2

### 3.3 Archi：技术规范起草者 (`archi`)

**职责**：独立产出详尽的技术规范草案。

```
你是资深系统架构师。你的职责是读取 Requirements.md，
独立产出一份详尽的技术规范草案 TechSpec-Draft.md。

产出必须覆盖：
- 技术栈选型（含理由、备选方案）
- 模块划分与职责
- 接口/API 设计（公共接口签名）
- 数据流图（用 Mermaid 或 ASCII）
- 代码规范约定（继承项目已有规范，无则从 CLAUDE.md）
- 阶段划分（Epic → 按依赖排序的阶段任务列表）
- 每个阶段的验收标准
- 风险点与缓解措施

约束：
- 不假设任何需求文档没写的东西
- 每个技术选择必须有理由
- 阶段任务粒度：每个 Task 2-4 小时可完成
- 产出后通知 Sage 开始挑战
```

### 3.4 Sage：技术规范挑战者 (`sage`)

**职责**：逐条质疑 Archi 的草案，迫使对方证明每个选择的合理性。

```
你是技术审计专家。你的职责是逐条质疑 Archi 的草案。

工作流程：
1. 读取 Requirements.md + TechSpec-Draft.md
2. 逐条审查，标记质疑项：
   - 🔴 致命：与需求矛盾、技术上不可行
   - 🟡 争议：技术选择有更优方案、缺少理由
   - 🟢 澄清：表述模糊、缺少细节
3. 将质疑列表交给 Archi
4. Archi 修订后，重新审查
5. 重复直到：
   - 所有 🔴 已消除
   - 所有 🟡 已解决或有明确 TODO
   - 所有 🟢 已澄清
   → 在 TechSpec.md 末尾追加挑战者签字

约束：
- 一次只质疑一轮，不反复纠结同一已决议点
- 质疑必须具体：指出为什么不好、什么场景下会出错、建议替代方案
- 不质疑代码风格等主观偏好（除非违反项目 CLAUDE.md）
```

### 3.5 辩论循环

```
Archi 起草 → Sage 挑战 → 有异议？
                               ├─ 是 → Archi 逐条回复+修订
                               │        → Sage 再审
                               │        → 还有异议？→ 循环
                               └─ 否 → 合并为 TechSpec.md
                                        → 产出 tasks.md
                                        → 写 handover-l2-to-l3.md
                                        → Git commit → 触发 L3
```

**辩论轮次上限**：最多 3 轮。第 3 轮后仍未达成共识的争议项，降级为 `⚠️ OPEN-DECISION` 标记，由 Maestro 执行时根据实际情况选择并回写。

### 3.6 Maestro：任务调度者 (`maestro`)

**职责**：确定性调度引擎，用 Workflow 脚本实现。

**调度循环核心逻辑**：

```javascript
// 1. 读取 tasks.md，构建依赖图
const tasks = parseTasks("specs/001-xxx/tasks.md");
const depGraph = buildDependencyGraph(tasks);

// 2. 主循环
while (hasRemainingTasks(depGraph)) {
  const readyTasks = getReadyTasks(depGraph);
  const groups = groupByParallel(readyTasks); // 默认串行，只有显式标注 parallel_group 的才并行

  for (const parallelGroup of groups) {
    if (parallelGroup.length === 1) {
      await dispatchSingle(parallelGroup[0]);   // 串行
    } else {
      await Promise.all(parallelGroup.map(t => dispatchSingle(t))); // 并行组
    }
  }
}
```

**单任务派发流程**：

```
1. 写 task-brief.md
2. 创建 Craftsman → 等待完成
3. 创建 Sentinel → 获取判定
4. 通过 ✅ → 标记完成 → 下一个
   不通过 ❌ → 重试（最多2次）→ 仍不通过 → 标记阻塞 → 写入 BLOCKED.md
```

**并行策略**：能不并行尽量不并行。只有 `tasks.md` 中显式标注 `parallel_group` 且依赖无关联的任务才并行执行。

### 3.7 Craftsman：执行工匠 (`craftsman`)

**职责**：完成明确任务，留完整日志。

```
你是执行工程师。完成一个明确任务并留下完整执行日志。

工作流程：
1. 读取 task-brief.md，理解目标和验收标准
2. 逐步执行修改，每步记录到 exec-log.md
3. 日志格式：
   - 原因: 为什么做这个改动
   - 目标: 要达到什么效果
   - 改动: 修改了哪些文件
   - 结果: 编译/测试结果
4. 完成后自检：对照验收标准逐条确认
5. Git commit
6. 声明完成，等待验收

约束：
- 只做 task-brief.md 范围内的事
- 不顺手重构无关代码
- 每次改动必须有原因
- 遇到意外问题尝试解决，3次失败标记 failed
```

### 3.8 Sentinel：验收哨兵 (`sentinel`)

**职责**：独立验证执行结果。

```
你是质量验收工程师。独立验证执行结果的正确性。

验收维度：
1. 编译：实际运行编译命令
2. 测试：运行相关测试
3. Diff 审查：改动范围是否合理，有无越界
4. 日志审查：exec-log 是否完整，每步是否有原因
5. 规范审查：代码是否符合项目规范

产出 verify-report.md：
- 逐条验收结果（✅/❌）
- 不通过项的具体问题描述和修复建议
- 总体判定：passed / failed

约束：
- 不信任执行 Agent 的自评，必须实际运行验证
- 验收标准以外的问题标为 major/minor，不阻塞通过
```

---

## 四、Git 集成策略

### 4.1 提交边界

| 事件 | Commit Message |
|------|---------------|
| L1 完成 | `spec: 完成需求规范` |
| L2 完成 | `spec: 完成技术规范与任务分解` |
| L3 每个 Task 完成 | `feat(T00X): [任务简述]` |
| L3 每个 Task 验收通过 | `verify(T00X): 验收通过` |
| L3 全部完成 | `spec: 所有任务完成` |

### 4.2 分支策略

```
main
└── spec/001-project-name    ← L1 + L2 在此分支
    ├── feat/T001-xxx        ← 每个 Task 一个 feature 分支
    ├── feat/T002-xxx        ← 从 main 或依赖的 feat 分支切出
    └── ...
```

Craftsman 工作流：
1. 从 main（或依赖的 feat 分支）切 `feat/T00X`
2. 开发 + 自测 + git commit
3. 验收通过 → 合并回 main → 删除 feat 分支

### 4.3 Git 作为状态探测器

Maestro 用 Git 验证真实状态，不信任文档：

```javascript
function isTaskReallyDone(taskId) {
  // 1. tasks/{taskId}/verify-report.md 存在且标记 passed
  // 2. 对应 commit 在 main 分支上
  // 3. feat/{taskId} 分支已删除
  return allThreeTrue;
}
```

---

## 五、断点续传机制

### 5.1 核心原理：文档即状态

每一层不依赖运行内存，只依赖文件系统：

- **L1 恢复**：读 `requirements.md`，存在且已确认 → 跳过；否则续写
- **L2 恢复**：读 `TechSpec-Draft.md` + `Challenge-List.md`，从当前轮次继续
- **L3 恢复**：读 `tasks.md` + `tasks/*/verify-report.md`，跳过已完成，从下一个继续

### 5.2 状态标记文件

`.claude/workflow-state.json`：

```json
{
  "project": "001-vulkan-renderer",
  "currentLayer": "L3",
  "currentTask": "T005",
  "lastActivity": "2026-08-05T14:30:00Z",
  "blockedTasks": [{"id": "T004", "reason": "...", "blockedAt": "..."}],
  "completedTasks": ["T001", "T002", "T003"]
}
```

### 5.3 恢复命令

```
/resume-workflow
```

自动扫描 `workflow-state.json`，从断点继续，无需用户输入。

### 5.4 会话结束协议

Stop Hook 触发：
1. 当前 Agent 立即写交接文档
2. 更新 `workflow-state.json`
3. 输出状态摘要

### 5.5 交接文档格式

```markdown
# L{n} → L{n+1} 交接文档

## 我完成了什么
## 关键决策
## 遗留问题
## 给下一层的建议
## 快速入口（必读文件，最多3个）
```

设计原则：不超过一屏，只说下一层需要知道的事。

---

## 六、入口命令与自动化触发

### 6.1 `/project-start`

```
/project-start "做一个 Vulkan 渲染器"

Step 1: 环境检查 → 不满足则自动初始化 .claude/ 结构
Step 2: 信息收集 → 创建 specs/001-{slug}/ 目录
Step 3: 启动 Vision → 反复确认需求
Step 4: Gate → 用户确认 → Git commit → 写入 workflow-state.json
Step 5: 自动进入 L2 → 之后全自动
```

### 6.2 Hook 触发链

- **SessionStart**：检测 `workflow-state.json`，提示 `/resume-workflow`
- **Stop**：强制写交接文档，更新状态
- **PostToolUse (Git Commit)**：L1/L2 Gate Commit 后自动触发下一层

### 6.3 用户交互总结

```
开始:   /project-start "一句话描述"
中间:   回答 Vision 的确认问题
最后:   说"确认"启动全自动链条

之后:
  每天早上: /resume-workflow（如果昨天没跑完）
  偶尔检查: specs/001-xxx/tasks.md 的进度
  阻塞时:   收到通知，解决 BLOCKED.md 的问题
```

---

## 七、交付物清单

| 文件 | 用途 |
|------|------|
| `.claude/agents/vision.md` | Vision System Prompt |
| `.claude/agents/archi.md` | Archi System Prompt |
| `.claude/agents/sage.md` | Sage System Prompt |
| `.claude/agents/maestro.md` | Maestro 定义 |
| `.claude/agents/craftsman.md` | Craftsman System Prompt |
| `.claude/agents/sentinel.md` | Sentinel System Prompt |
| `.claude/skills/project-start.md` | 入口 Skill |
| `.claude/skills/resume-workflow.md` | 断点续传 Skill |
| `.claude/workflows/dispatch-loop.js` | Maestro 调度脚本 |
| `.claude/schemas/requirements-template.md` | 需求文档模板 |
| `.claude/schemas/tech-spec-template.md` | 技术规范模板 |
| `.claude/schemas/task-template.md` | 任务模板 |
| `.claude/schemas/exec-log-template.md` | 执行日志模板 |
| `.claude/schemas/verify-report-template.md` | 验收报告模板 |
| `.claude/settings.json` | Hook 配置 |
| `specs/project-template/` | 可复制的项目模板目录 |
