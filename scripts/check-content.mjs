// 内容底线自检：npm run check
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { parseClock } from '../src/lib/clock.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = ['docs-modules', 'docs-ethics', 'docs-labs', 'docs-kb'].flatMap((d) => walk(path.join(root, d))).filter((f) => f.endsWith('.mdx'));
const required = ['id', 'module', 'title', 'courseDay', 'videoUrl', 'visibility', 'level', 'estimatedMinutes', 'objectives', 'contentStatus'];
const errors = [];
const ids = new Set();
for (const f of files) {
  const rel = path.relative(root, f);
  const raw = fs.readFileSync(f, 'utf8');
  const { data, content } = matter(raw);
  if (data.module && data.courseDay !== undefined && data.id !== 'overview') {
    for (const k of required) if (data[k] === undefined) errors.push(`${rel}: 缺少 frontmatter 字段 ${k}`);
    if (ids.has(data.id)) errors.push(`${rel}: id 重复 ${data.id}`);
    ids.add(data.id);
    const v = String(data.videoUrl || '');
    if (!/^https:\/\/www\.bilibili\.com\/video\/BV[0-9A-Za-z]+\//.test(v)) errors.push(`${rel}: videoUrl 必须是 B 站外链`);
    if (!v.includes('p=__') && !data.videoVerified) errors.push(`${rel}: 填了分 P 号但 videoVerified 不是 true`);
    if (/^#{2} /m.test(content)) {
      for (const h of ['本讲在讲什么', '核心重点时间段', '关键点总结', '自测'])
        if (!content.includes(`## ${h}`)) errors.push(`${rel}: 缺少正文段落「${h}」`);
    }
    if (Array.isArray(data.keyMoments) && data.keyMoments.length) {
      const dur = parseClock(data.videoDuration);
      for (const moment of data.keyMoments) {
        const sec = parseClock(moment?.start);
        if (sec == null) errors.push(`${rel}: keyMoments start 无法解析 ${moment?.start}`);
        else if (dur != null && sec >= dur) errors.push(`${rel}: keyMoments start ${moment.start} 不小于 videoDuration ${data.videoDuration}`);
      }
    }
  }
  if (/```/.test(content)) errors.push(`${rel}: 含代码块`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`check ok: ${files.length} 个 mdx，${ids.size} 个课时页`);
