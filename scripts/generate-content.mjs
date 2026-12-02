// 从 data/curriculum.mjs 生成 docs-modules/ 下的模块页与课时页。
// 默认不覆盖已有文件（避免冲掉人工写的内容）；`--force` 才覆盖。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { modules, lessons, dayRange, VIDEO_URL_PLACEHOLDER } from '../data/curriculum.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const force = process.argv.includes('--force');
const out = path.join(root, 'docs-modules');
let written = 0, skipped = 0;

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (fs.existsSync(file) && !force) { skipped++; return; }
  fs.writeFileSync(file, content);
  written++;
}
const q = (s) => JSON.stringify(s);
const list = (arr) => (arr.length ? '\n' + arr.map((x) => `  - ${q(x)}`).join('\n') : ' []');
const flow = (arr) => `[${arr.map((x) => (typeof x === 'number' ? x : q(x))).join(', ')}]`;

// ---------- 总览 ----------
write(path.join(out, 'overview.mdx'), `---
id: overview
title: 课程模块总览
slug: /
sidebar_position: 0
---

# 课程模块总览

18 个模块，可见性分三档：**核心**（直接显示）、**选修**（显示，标注前置）、**进阶**（默认折叠，需通过伦理单元并勾选授权声明后才显示课时列表）。

<ModuleTable />

:::info 第一期状态
M01、M03 为全部课时页（draft）；M16 为课时骨架（stub）；M04 有 1 篇自写导读；其余模块只有模块页和课程日目录。
:::
`);

// ---------- 模块 ----------
for (const [i, m] of modules.entries()) {
  const dir = path.join(out, m.id.toLowerCase());
  const adv = m.visibility === 'advanced';
  const lessonIds = lessons.filter((l) => l.module === m.id).map((l) => l.id);
  write(path.join(dir, '_category_.json'), JSON.stringify({
    label: `${adv ? '🔒 ' : ''}${m.id} ${m.title}`,
    position: i + 1,
    collapsed: !(m.id === 'M01' || m.id === 'M03'),
    className: adv ? 'sidebar-advanced' : undefined,
  }, null, 2) + '\n');

  const fm = [
    '---',
    `title: ${q(`${m.id} ${m.title}`)}`,
    `moduleId: ${m.id}`,
    `sidebar_position: 0`,
    `sidebar_label: ${q(`模块页：${m.title}`)}`,
    `courseDays: ${flow(m.days)}`,
    `visibility: ${m.visibility}`,
    `summary: ${q(m.summary)}`,
    `prerequisites: ${flow(m.prerequisites ?? [])}`,
    `lessons:${list(lessonIds)}`,
    ...(adv ? ['unlockRule: ethics_passed'] : []),
    `pathBelongs: ${q(m.path)}`,
    `phase1Status: ${q(m.phase1)}`,
    ...(m.daysTodo ? ['courseDaysTodo: true'] : []),
    '---',
  ].join('\n');
  const body = adv
    ? `\n<AdvancedGate>\n\n<ModuleOverview />\n\n</AdvancedGate>\n`
    : `\n<ModuleOverview />\n`;
  write(path.join(dir, 'index.mdx'), fm + '\n' + body);
}

// ---------- 课时 ----------
const TOPIC_KW = (t) => t.replace(/[（）()]/g, ' ').split(/[、，,/：:\s]+/).filter((x) => x && x.length > 1).slice(0, 5);

for (const [i, l] of lessons.entries()) {
  const m = modules.find((x) => x.id === l.module);
  const dir = path.join(out, l.module.toLowerCase());
  const pos = lessons.filter((x) => x.module === l.module).indexOf(l) + 1;
  const dayLabel = Array.isArray(l.courseDay) ? `${l.courseDay[0]}–${l.courseDay[1]}` : l.courseDay;
  const topic = l.title;
  const fm = [
    '---',
    `id: ${l.id}`,
    `module: ${l.module}`,
    `title: ${q(l.title)}`,
    `sidebar_position: ${pos}`,
    `sidebar_label: ${q(l.selfWritten ? l.title : `第 ${dayLabel} 天 · ${l.title}`)}`,
    `courseDay: ${Array.isArray(l.courseDay) ? flow(l.courseDay) : l.courseDay}`,
    `videoUrl: ${VIDEO_URL_PLACEHOLDER}   # TODO 建页时核对 B 站分 P 号后填；统一写成 ?p=__`,
    `videoVerified: false`,
    `videoDuration: ${q(l.videoDuration)}`,
    `visibility: ${l.visibility}`,
    `level: ${l.level}`,
    `prerequisites: ${flow(l.prerequisites)}`,
    `estimatedMinutes: ${l.estimatedMinutes}`,
    'objectives:',
    `  - ${q(`TODO：用自己的话说明「${topic}」要解决什么问题`)}`,
    `  - ${q('TODO：说清本讲 2–3 个核心概念及相互关系')}`,
    `  - ${q('TODO：能指出本讲涉及的一处常见安全风险及其成因')}`,
    'defenseFocus:',
    `  - ${q('TODO：写 1–3 条对应的防御 / 检测要点（不写利用步骤）')}`,
    `keywords: ${flow(TOPIC_KW(l.title.replace(/^[^：]*：/, '')))}`,
    `quizId: ${l.quizId ? q(l.quizId) : '""'}`,
    `labId: ${l.labId ? q(l.labId) : '""'}`,
    `contentStatus: ${l.contentStatus}`,
    `reviewedBy: ""`,
    ...(l.optional ? ['optional: true'] : []),
    '---',
  ].join('\n');

  const adv = l.visibility === 'advanced';
  const gate = (txt) => (adv ? `\n<AdvancedGate>\n\n${txt.trim()}\n\n</AdvancedGate>\n` : txt);
  const note = l.note ? `\n:::caution 写作边界\n${l.note}\n:::\n` : '';
  const core = `
<LessonHeader />
${note}
## 本讲在讲什么
${gate(`
:::note TODO
用 3–5 句话**自己写**本讲摘要（不搬讲义、不贴视频字幕）。
:::
`)}
## 核心概念
${gate(`
:::note TODO
列出 3–5 个核心概念与原理；只写「是什么、为什么」，**不写利用步骤、PoC、payload、工具命令参数组合**。
:::
`)}
## 防御与检测要点
${gate(`
:::note TODO
至少 3 条防御 / 检测要点（见页面顶部 \`defenseFocus\`）。
:::
`)}
## 自测

<QuizPlaceholder />

> 练习（如有）只能在自建或明确授权的环境中进行（本机 Docker 靶场、学校实验室），本站只写实验目标与完成标准。

## 延伸阅读
${gate(`
:::note TODO
补充公开文档链接（如 OWASP、官方文档）。**不要放视频转存、讲义转存或评论区资料。**
:::
`)}
<LessonProgress />
`;
  const body = core;
  write(path.join(dir, `${l.id}.mdx`), fm + '\n' + body);
}

console.log(`modules=${modules.length} lessons=${lessons.length} written=${written} skipped(existing)=${skipped}`);
