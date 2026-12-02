// 用 Node 内置 node:sqlite 建本地库：db/local/xiaodi.sqlite（已在 .gitignore）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'db/local');
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, 'xiaodi.sqlite');
if (fs.existsSync(file)) fs.rmSync(file);
const db = new DatabaseSync(file);
db.exec(fs.readFileSync(path.join(root, 'db/sqlite/schema.sql'), 'utf8'));
db.exec(fs.readFileSync(path.join(root, 'db/seed/seed.sql'), 'utf8'));
for (const t of ['modules', 'lessons', 'paths', 'path_items', 'labs', 'quizzes']) {
  console.log(t, db.prepare(`SELECT count(*) AS c FROM ${t}`).get().c);
}
db.close();
console.log('ok ->', file);
