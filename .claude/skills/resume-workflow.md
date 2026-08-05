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
- 否则重新启动 Vision

**如果 currentLayer = "L2"**：
- 检查 `TechSpec-Draft.md` 是否存在
- 检查 `Challenge-List.md` 是否存在
- 从当前辩论轮次继续（恢复 Archi 或 Sage）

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
