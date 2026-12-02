// frontmatter 同步脚本：扫描 docs-modules/**/*.mdx，生成
//   src/data/lessons.json  —— 前端（/me、路径页、模块页）使用
//   src/data/modules.json
//   db/seed/seed.sql       —— modules / lessons / paths / path_items / labs / quizzes(gate) 种子数据
//                             （Supabase 与 SQLite 通用的 upsert 语句）
// 在 npm start / npm run build 前自动执行（prestart / prebuild）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { modules, paths, dayRange } from '../data/curriculum.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modDir = path.join(root, 'docs-modules');

function walk(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
}

const lessons = [];
for (const f of walk(modDir).filter((x) => x.endsWith('.mdx'))) {
  const { data } = matter(fs.readFileSync(f, 'utf8'));
  if (!data.id || !data.module || data.id === 'overview') continue;
  const cd = data.courseDay;
  lessons.push({
    id: data.id, module: data.module, title: data.title,
    courseDay: Array.isArray(cd) ? cd[0] : cd,
    courseDayEnd: Array.isArray(cd) ? cd[1] : null,
    videoUrl: data.videoUrl, videoVerified: !!data.videoVerified, videoDuration: data.videoDuration || '',
    ...(Array.isArray(data.keyMoments) && data.keyMoments.length
      ? { segmentCount: data.keyMoments.length }
      : {}),
    visibility: data.visibility, level: data.level, estimatedMinutes: data.estimatedMinutes,
    contentStatus: data.contentStatus, optional: !!data.optional,
    quizId: data.quizId || '', labId: data.labId || '',
    path: `/modules/${data.module.toLowerCase()}/${data.id}`,
  });
}
lessons.sort((a, b) => a.module.localeCompare(b.module) || a.courseDay - b.courseDay);

const outModules = modules.map((m, i) => ({
  id: m.id, title: m.title, days: dayRange(m), visibility: m.visibility, sortOrder: i + 1,
  path: `/modules/${m.id.toLowerCase()}`, pathBelongs: m.path, phase1: m.phase1, summary: m.summary,
  daysTodo: !!m.daysTodo, lessonCount: lessons.filter((l) => l.module === m.id).length,
}));

fs.mkdirSync(path.join(root, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(root, 'src/data/lessons.json'), JSON.stringify(lessons, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'src/data/modules.json'), JSON.stringify(outModules, null, 2) + '\n');

// ---------- SQL 种子 ----------
const s = (v) => (v == null || v === '' ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const n = (v) => (v == null ? 'NULL' : Number(v));
const sql = [];
sql.push('-- 由 scripts/sync-lessons.mjs 自动生成，请勿手改。适用于 PostgreSQL(Supabase) 与 SQLite(>=3.24)。');
sql.push('');
for (const m of outModules) {
  sql.push(`INSERT INTO modules (id,title,course_days,visibility,sort_order) VALUES (${s(m.id)},${s(m.title)},${s(m.days)},${s(m.visibility)},${m.sortOrder}) ON CONFLICT (id) DO UPDATE SET title=excluded.title, course_days=excluded.course_days, visibility=excluded.visibility, sort_order=excluded.sort_order;`);
}
sql.push('');
for (const l of lessons) {
  sql.push(`INSERT INTO lessons (id,module_id,title,course_day,course_day_end,video_url,visibility,level,est_minutes,content_status) VALUES (${s(l.id)},${s(l.module)},${s(l.title)},${n(l.courseDay)},${n(l.courseDayEnd)},${s(l.videoUrl)},${s(l.visibility)},${n(l.level)},${n(l.estimatedMinutes)},${s(l.contentStatus)}) ON CONFLICT (id) DO UPDATE SET module_id=excluded.module_id, title=excluded.title, course_day=excluded.course_day, course_day_end=excluded.course_day_end, video_url=excluded.video_url, visibility=excluded.visibility, level=excluded.level, est_minutes=excluded.est_minutes, content_status=excluded.content_status;`);
}
sql.push('');
for (const p of paths) {
  sql.push(`INSERT INTO paths (id,title,description,visibility) VALUES (${s(p.id)},${s(p.title)},${s(p.description)},${s(p.visibility)}) ON CONFLICT (id) DO UPDATE SET title=excluded.title, description=excluded.description, visibility=excluded.visibility;`);
  let order = 0;
  for (const it of p.items) {
    const [kind, ref] = it.split(':');
    if (kind !== 'm') continue; // 伦理页 / 实验不在 lessons 表里
    for (const l of lessons.filter((x) => x.module === ref)) {
      order++;
      sql.push(`INSERT INTO path_items (path_id,lesson_id,sort_order,required) VALUES (${s(p.id)},${s(l.id)},${order},${l.optional ? 'FALSE' : 'TRUE'}) ON CONFLICT (path_id,lesson_id) DO UPDATE SET sort_order=excluded.sort_order, required=excluded.required;`);
    }
  }
}
sql.push('');
sql.push(`INSERT INTO labs (id,title,env_note,objectives,lesson_id) VALUES ('lab-guestbook','结课作业：做一个留言板，再把它做得更安全','在自己的电脑或自己搭的环境里运行留言板。','用 PHP 或 Python 写一个能登录、留言和上传文件的小应用。用 M03 学过的办法一项项把它做得更安全，再提交代码和修改说明的链接。',NULL) ON CONFLICT (id) DO UPDATE SET title=excluded.title, env_note=excluded.env_note, objectives=excluded.objectives;`);
sql.push(`INSERT INTO quizzes (id,lesson_id,title,pass_score,max_attempts,is_gate) VALUES ('q-ethics',NULL,'伦理测验（10 题，满分才通过）',100,NULL,TRUE) ON CONFLICT (id) DO UPDATE SET title=excluded.title, pass_score=excluded.pass_score, is_gate=excluded.is_gate;`);
sql.push('');
fs.mkdirSync(path.join(root, 'db/seed'), { recursive: true });
fs.writeFileSync(path.join(root, 'db/seed/seed.sql'), sql.join('\n'));
console.log(`sync: modules=${outModules.length} lessons=${lessons.length}`);
