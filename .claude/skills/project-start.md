---
name: project-start
description: 启动 Agent 递阶自主工作流 — 从用户需求到全自动执行的唯一入口
argument-hint: "[项目简述]"
---

# /project-start — 启动自主工作流

传入一句话项目描述，启动四级递阶 Agent 链条。

## 执行流程

### Step 1: 环境检查
检查项目根目录是否存在：
- `.claude/agents/` — Agent 定义
- `.claude/schemas/` — 文档模板
- `.claude/settings.json` — Hook 配置
- `specs/` — 规范文档目录

如有缺失，自动从 `.claude/` 模板初始化。

### Step 2: 信息收集
- 项目名称/代号
- 从用户输入提取 slug (lowercase-hyphenated)
- 创建 `specs/001-{slug}/` 目录

### Step 3: 启动 Vision
调用 Vision Agent：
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

### Step 5: 自动进入 L2 — Archi+Sage 辩论
```
1. 调用 Archi:
   Agent({
     agentType: "archi",
     prompt: "读取 specs/001-xxx/requirements.md 和 handover-l1-to-l2.md，产出技术规范草案。"
   })

2. 草案完成后，调用 Sage:
   Agent({
     agentType: "sage",
     prompt: "读取 requirements.md 和 TechSpec-Draft.md，逐条审查并写出质疑列表。"
   })

3. 如果有异议 → 回到 Archi 修订（最多 3 轮）

4. Sage 签字后:
   → 合并草案和修订 → 写入 tech-spec.md + tasks.md
   → 写入 handover-l2-to-l3.md
   → Git commit
   → 更新 workflow-state.json: {currentLayer: "L3"}
```

### Step 6: 自动进入 L3 — Maestro 调度
```
1. 调用 Maestro Agent
2. Maestro 读取 tasks.md 和 handover-l2-to-l3.md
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
