---
name: verify-report-template
description: Sentinel 的验收报告模板
---

# [T00X] 验收报告

## 验收概要
- **验收时间**: [ISO timestamp]
- **总体判定**: ✅ PASSED / ❌ FAILED
- **验收人**: Sentinel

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

## 判定规则

| 条件 | 判定 |
|------|------|
| 所有 blocker = 0, major = 0 | ✅ PASSED |
| 有 blocker 或 major | ❌ FAILED |
| 只有 minor | ✅ PASSED（minor 不阻塞） |
