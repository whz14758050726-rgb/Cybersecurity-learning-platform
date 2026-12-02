-- 方案二数据模型 —— 本地 SQLite 版（表结构同 db/supabase/migrations/0001_init.sql）。
-- 无 RLS、无登录：用于本地开发、PocketBase / FastAPI + SQLite 备选方案的起点。
-- jsonb 列在这里是 TEXT（存 JSON 字符串）；判分函数需由应用层实现（答案不要下发给前端）。
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS modules (
  id          TEXT PRIMARY KEY CHECK (id GLOB 'M[0-9][0-9]'),
  title       TEXT NOT NULL,
  course_days TEXT NOT NULL,
  visibility  TEXT NOT NULL CHECK (visibility IN ('core','elective','advanced')),
  sort_order  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lessons (
  id             TEXT PRIMARY KEY,
  module_id      TEXT NOT NULL REFERENCES modules(id),
  title          TEXT NOT NULL,
  course_day     INTEGER,
  course_day_end INTEGER,
  video_url      TEXT,
  visibility     TEXT NOT NULL CHECK (visibility IN ('core','elective','advanced')),
  level          INTEGER NOT NULL CHECK (level BETWEEN 1 AND 3),
  est_minutes    INTEGER,
  content_status TEXT NOT NULL CHECK (content_status IN ('stub','draft','reviewed'))
);
CREATE INDEX IF NOT EXISTS lessons_module_idx ON lessons(module_id);

CREATE TABLE IF NOT EXISTS paths (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT,
  visibility  TEXT NOT NULL CHECK (visibility IN ('core','elective','advanced'))
);

CREATE TABLE IF NOT EXISTS path_items (
  path_id    TEXT NOT NULL REFERENCES paths(id) ON DELETE CASCADE,
  lesson_id  TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  required   INTEGER NOT NULL DEFAULT 1 CHECK (required IN (0,1)),
  PRIMARY KEY (path_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS profiles (
  id               TEXT PRIMARY KEY,
  nickname         TEXT,
  role             TEXT NOT NULL DEFAULT 'learner' CHECK (role IN ('learner','editor','admin')),
  ethics_passed_at TEXT,
  consent_signed_at TEXT,
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS progress (
  user_id            TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lesson_id          TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  status             TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started','watching','done')),
  video_confirmed_at TEXT,
  notes_url          TEXT,
  updated_at         TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS quizzes (
  id           TEXT PRIMARY KEY,
  lesson_id    TEXT REFERENCES lessons(id) ON DELETE SET NULL,
  title        TEXT NOT NULL,
  pass_score   INTEGER NOT NULL DEFAULT 60 CHECK (pass_score BETWEEN 0 AND 100),
  max_attempts INTEGER,
  is_gate      INTEGER NOT NULL DEFAULT 0 CHECK (is_gate IN (0,1))
);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  quiz_id     TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('single','multi','judge')),
  stem        TEXT NOT NULL,
  options     TEXT CHECK (options IS NULL OR json_valid(options)),
  answer      TEXT NOT NULL CHECK (json_valid(answer)),
  explanation TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS quiz_questions_quiz_idx ON quiz_questions(quiz_id, sort_order);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id           TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  quiz_id      TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  user_id      TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  answers      TEXT NOT NULL CHECK (json_valid(answers)),
  score        INTEGER NOT NULL,
  passed       INTEGER NOT NULL CHECK (passed IN (0,1)),
  submitted_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS quiz_attempts_user_idx ON quiz_attempts(user_id, quiz_id);

CREATE TABLE IF NOT EXISTS labs (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  env_note   TEXT,
  objectives TEXT,
  rubric     TEXT CHECK (rubric IS NULL OR json_valid(rubric)),
  lesson_id  TEXT REFERENCES lessons(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS lab_submissions (
  id           TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  lab_id       TEXT NOT NULL REFERENCES labs(id) ON DELETE CASCADE,
  user_id      TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  repo_url     TEXT,
  report_url   TEXT,
  self_check   TEXT CHECK (self_check IS NULL OR json_valid(self_check)),
  status       TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','reviewed','needs_revision')),
  reviewer_id  TEXT REFERENCES profiles(id),
  feedback     TEXT,
  submitted_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS announcements (
  id           TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  title        TEXT NOT NULL,
  body         TEXT,
  published_at TEXT
);
