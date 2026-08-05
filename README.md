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

| 层级 | Agent | 角色 | 需要用户介入？ |
|------|-------|------|---------------|
| L1 | **Vision** | 需求愿景规划师 | ✅ 确认需求时 |
| L2 | **Archi + Sage** | 架构设计师 + 技术贤者审计 | ❌ 全自动 |
| L3 | **Maestro** | 任务指挥家 | ❌ 全自动 |
| L4 | **Craftsman + Sentinel** | 执行工匠 + 验收哨兵 | ❌ 全自动 |

## 工作流架构

```
用户 → Vision (L1) → Archi+Sage (L2) → Maestro (L3) → Craftsman+Sentinel (L4)
       需求规范化       挑战者辩论           任务调度          执行-验收配对
```

## 目录结构

- `.claude/agents/` — 6 个 Agent 的 System Prompt
- `.claude/skills/` — `/project-start` 和 `/resume-workflow` 命令
- `.claude/workflows/` — Maestro 确定性调度脚本
- `.claude/schemas/` — 所有文档模板
- `.claude/settings.json` — Hook 自动化配置

## 设计文档

- [设计规范](docs/superpowers/specs/2026-08-05-agent-hierarchy-workflow-design.md)
- [实现计划](docs/superpowers/plans/2026-08-05-agent-hierarchy-workflow-plan.md)

## 依赖

- Claude Code (含 Agent/Skill/Hook/Workflow 功能)
- Git
- 无其他外部依赖
