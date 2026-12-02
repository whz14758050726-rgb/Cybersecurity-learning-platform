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

这里有 18 个模块（每个模块是一组课）。**必学**可以先看，**选学**可以按兴趣挑。选学模块会标出建议先看哪些课。**进阶**适合有基础后再看。

<ModuleTable />

:::info 现在能看什么
M01 和 M03 的课时页已列齐。M16 的课时页已建好，笔记还没写。M04 有一篇本站写的入门说明。其余模块只有模块介绍和目录。
:::
`);

// ---------- 模块 ----------
for (const [i, m] of modules.entries()) {
  const dir = path.join(out, m.id.toLowerCase());
  const lessonIds = lessons.filter((l) => l.module === m.id).map((l) => l.id);
  write(path.join(dir, '_category_.json'), JSON.stringify({
    label: `${m.id} ${m.title}`,
    position: i + 1,
    collapsed: !(m.id === 'M01' || m.id === 'M03'),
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
    `pathBelongs: ${q(m.path)}`,
    `phase1Status: ${q(m.phase1)}`,
    ...(m.daysTodo ? ['courseDaysTodo: true'] : []),
    '---',
  ].join('\n');
  const body = `\n<ModuleOverview />\n`;
  write(path.join(dir, 'index.mdx'), fm + '\n' + body);
}

// ---------- 课时 ----------
const TOPIC_KW = (t) => t.replace(/[（）()]/g, ' ').split(/[、，,/：:\s]+/).filter((x) => x && x.length > 1).slice(0, 5);

for (const [i, l] of lessons.entries()) {
  const m = modules.find((x) => x.id === l.module);
  const dir = path.join(out, l.module.toLowerCase());
  const pos = lessons.filter((x) => x.module === l.module).indexOf(l) + 1;
  const dayLabel = Array.isArray(l.courseDay) ? `${l.courseDay[0]}–${l.courseDay[1]}` : l.courseDay;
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
    `  - ${q('看完后，试着用自己的话说说这节课讲了什么问题。')}`,
    `  - ${q('挑两三个新词，说说它们各是什么意思，有什么关系。')}`,
    `  - ${q('试着说出课里提到的一种安全风险，以及它是怎么来的。')}`,
    'keyMoments: []',
    `keywords: ${flow(TOPIC_KW(l.title.replace(/^[^：]*：/, '')))}`,
    `quizId: ${l.quizId ? q(l.quizId) : '""'}`,
    `labId: ${l.labId ? q(l.labId) : '""'}`,
    `contentStatus: ${l.contentStatus}`,
    `reviewedBy: ""`,
    ...(l.optional ? ['optional: true'] : []),
    '---',
  ].join('\n');

  const core = `
<LessonHeader />

## 本讲在讲什么

:::note 笔记还没写
先看视频。学完可以在课页上方打勾。
:::

## 核心重点时间段

<KeyMoments />

## 关键点总结

:::note 要点还没整理
看完可以记下你觉得最重要的几句话。
:::

## 自测

<QuizPlaceholder />

<LessonProgress />
`;
  const body = core;
  write(path.join(dir, `${l.id}.mdx`), fm + '\n' + body);
}

console.log(`modules=${modules.length} lessons=${lessons.length} written=${written} skipped(existing)=${skipped}`);
