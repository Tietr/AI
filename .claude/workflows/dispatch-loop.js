export const meta = {
  name: 'dispatch-loop',
  description: 'Maestro 任务调度循环 — 读取 tasks.md，按依赖图派发 Craftsman-Sentinel 任务对',
  phases: [
    { title: 'Parse', detail: '读取 tasks.md 并构建依赖图' },
    { title: 'Dispatch', detail: '派发 Craftsman-Sentinel 任务对' },
    { title: 'Report', detail: '生成调度报告' },
  ],
};

// ============================================================
// 数据结构
// ============================================================

/**
 * @typedef {Object} Task
 * @property {string} id - T001, T002, ...
 * @property {string} title
 * @property {string[]} dependsOn
 * @property {string|null} parallelGroup
 * @property {string} goal
 * @property {string[]} acceptanceCriteria
 * @property {string} stage
 * @property {number} retryCount
 * @property {'pending'|'executing'|'verifying'|'passed'|'failed'|'blocked'} status
 */

// ============================================================
// 工具函数
// ============================================================

function parseTasks(markdown) {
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

function buildDepGraph(tasks) {
  const graph = new Map();
  for (const t of tasks) {
    graph.set(t.id, {
      task: t,
      dependencies: t.dependsOn || [],
      dependents: [],
    });
  }
  for (const t of tasks) {
    for (const depId of t.dependsOn || []) {
      const dep = graph.get(depId);
      if (dep) dep.dependents.push(t.id);
    }
  }
  return graph;
}

function detectCycles(depGraph) {
  const visited = new Set(), stack = new Set();
  function dfs(id) {
    if (stack.has(id)) return true;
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
  log(`🎯 ${task.id}: ${task.title} — 派发 Craftsman`);
  task.status = 'executing';

  // 1. 写 task-brief.md
  const brief = generateTaskBrief(task);

  // 2. 创建 Craftsman（执行子Agent）
  const execPrompt = [
    `## 任务: ${task.id} — ${task.title}`,
    '',
    `**目标**: ${task.goal}`,
    `**验收标准**:`,
    ...task.acceptanceCriteria.map((c, i) => `  ${i + 1}. ${c}`),
    '',
    `**工作目录**: ${taskDir}`,
    `**需要读取的文件**:`,
    `  - ${specDir}/tech-spec.md (技术约束)`,
    `  - ${taskDir}/task-brief.md (任务详情)`,
    '',
    `请按照你的工作流程执行此任务。完成后在 exec-log.md 中声明最终状态。`,
  ].join('\n');

  const execResult = await agent(execPrompt, {
    agentType: 'craftsman',
    label: `craftsman:${task.id}`,
    phase: 'Dispatch',
  });

  if (!execResult || /status:\s*failed/i.test(execResult)) {
    task.status = 'failed';
    log(`❌ ${task.id} Craftsman 执行失败`);
    return { success: false, task, reason: 'execution failed' };
  }

  // 3. 创建 Sentinel（验收子Agent）
  task.status = 'verifying';
  const verifyPrompt = [
    `## 验收任务: ${task.id} — ${task.title}`,
    '',
    `**需要读取的文件**:`,
    `  - ${taskDir}/task-brief.md (验收标准)`,
    `  - ${taskDir}/exec-log.md (执行记录)`,
    '',
    `**验收维度**: 编译、测试、Diff审查、日志审查、规范审查`,
    '',
    `请独立验证 Craftsman 的执行结果，产出 verify-report.md。`,
  ].join('\n');

  const verifyResult = await agent(verifyPrompt, {
    agentType: 'sentinel',
    label: `sentinel:${task.id}`,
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
  });

  if (!verifyResult || !verifyResult.passed) {
    task.status = 'failed';
    const issues = verifyResult?.issues?.map(i => i.description).join('; ') || 'unknown';
    log(`❌ ${task.id} Sentinel 验收不通过: ${issues}`);
    return { success: false, task, reason: 'verification failed', issues: verifyResult?.issues };
  }

  task.status = 'passed';
  log(`✅ ${task.id} 通过 Sentinel 验收`);
  return { success: true, task };
}

function generateTaskBrief(task) {
  const lines = [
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
    ...task.acceptanceCriteria.map((c, i) => `${i + 1}. [ ] ${c}`),
    `${task.acceptanceCriteria.length + 1}. [ ] 代码编译通过 (0 errors, 0 warnings)`,
    `${task.acceptanceCriteria.length + 2}. [ ] 相关测试通过，覆盖率 >= 80%`,
    `${task.acceptanceCriteria.length + 3}. [ ] exec-log.md 完整`,
  ];
  return lines.join('\n');
}

// ============================================================
// 主调度循环
// ============================================================

phase('Parse');

const specDir = args?.specDir || 'specs/001-project-name';
const tasksMd = args?.tasksMd;

if (!tasksMd) {
  log('❌ 缺少 tasks.md 内容（通过 args.tasksMd 传入）');
  throw new Error('Missing tasks.md content');
}

const tasks = parseTasks(tasksMd);
log(`📋 解析到 ${tasks.length} 个任务`);

const depGraph = buildDepGraph(tasks);

if (detectCycles(depGraph)) {
  log('❌ 检测到循环依赖！请检查 tasks.md 的 depends_on 字段');
  throw new Error('Circular dependency detected');
}

log('✅ 依赖图无循环');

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
          log(`🚫 ${t.id} 重试 ${MAX_RETRIES} 次仍未通过 Sentinel 验收，标记为阻塞`);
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
            log(`🚫 ${t.id} 重试 ${MAX_RETRIES} 次仍未通过 Sentinel 验收，标记为阻塞`);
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
  '📊 Maestro 调度报告:',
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
