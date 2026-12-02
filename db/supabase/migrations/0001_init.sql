-- 方案二「结构化自学站」数据模型（plan2-implementation.md 第 4 节）
-- Supabase / PostgreSQL 版本。仅为迁移文件，本仓库没有创建任何 Supabase 项目。
-- 原则：课时内容放 Git，构建时用 scripts/sync-lessons.mjs 把 frontmatter 同步进 lessons 表；
--       数据库只存「人和进度」。不收集真实姓名、学号；实验提交只存链接，不存附件。

-- ============ 内容表（由同步脚本写入，前端只读） ============
create table if not exists public.modules (
  id          text primary key check (id ~ '^M[0-9]{2}$'),   -- M01..M18
  title       text not null,
  course_days text not null,                                  -- 如 '1–11'
  visibility  text not null check (visibility in ('core','elective','advanced')),
  sort_order  int  not null
);

create table if not exists public.lessons (
  id             text primary key,                            -- 如 m03-d23
  module_id      text not null references public.modules(id),
  title          text not null,
  course_day     int,                                         -- 合并分 P 时为起始日
  course_day_end int,                                         -- [偏离文档的新增列] 合并分 P 的结束日，否则为空
  video_url      text,                                        -- 只允许 B 站外链；?p=__ 表示待核对
  visibility     text not null check (visibility in ('core','elective','advanced')),
  level          int  not null check (level between 1 and 3),
  est_minutes    int,
  content_status text not null check (content_status in ('stub','draft','reviewed'))
);
create index if not exists lessons_module_idx on public.lessons(module_id);

create table if not exists public.paths (
  id          text primary key,
  title       text not null,
  description text,
  visibility  text not null check (visibility in ('core','elective','advanced'))
);

create table if not exists public.path_items (
  path_id    text not null references public.paths(id) on delete cascade,
  lesson_id  text not null references public.lessons(id) on delete cascade,
  sort_order int  not null,
  required   boolean not null default true,
  primary key (path_id, lesson_id)
);

-- ============ 人与进度 ============
create table if not exists public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  nickname         text,                                      -- 昵称即可，不收集真实姓名/学号
  role             text not null default 'learner' check (role in ('learner','editor','admin')),
  ethics_passed_at timestamptz,
  consent_signed_at timestamptz,
  created_at       timestamptz not null default now()
);

create table if not exists public.progress (
  user_id            uuid not null references auth.users(id) on delete cascade,
  lesson_id          text not null references public.lessons(id) on delete cascade,
  status             text not null default 'not_started' check (status in ('not_started','watching','done')),
  video_confirmed_at timestamptz,                             -- 学员自己确认看完；不追踪 B 站播放数据
  notes_url          text,
  updated_at         timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- ============ 测验 ============
create table if not exists public.quizzes (
  id           text primary key,                              -- 如 q-m03-d23 / q-ethics
  lesson_id    text references public.lessons(id) on delete set null,   -- 可空
  title        text not null,
  pass_score   int  not null default 60 check (pass_score between 0 and 100),   -- [文档未指定] 默认 60，伦理测验应设 100
  max_attempts int,                                           -- 空 = 不限次数
  is_gate      boolean not null default false                 -- 伦理测验为 true
);

create table if not exists public.quiz_questions (
  id          uuid primary key default gen_random_uuid(),
  quiz_id     text not null references public.quizzes(id) on delete cascade,
  type        text not null check (type in ('single','multi','judge')),
  stem        text not null,
  options     jsonb,
  answer      jsonb not null,                                 -- 仅服务端可读，见下方列级授权
  explanation text,
  sort_order  int not null default 0
);
create index if not exists quiz_questions_quiz_idx on public.quiz_questions(quiz_id, sort_order);

create table if not exists public.quiz_attempts (
  id           uuid primary key default gen_random_uuid(),
  quiz_id      text not null references public.quizzes(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  answers      jsonb not null,
  score        int  not null,
  passed       boolean not null,
  submitted_at timestamptz not null default now()
);
create index if not exists quiz_attempts_user_idx on public.quiz_attempts(user_id, quiz_id);

-- ============ 实验 ============
create table if not exists public.labs (
  id         text primary key,                                -- 如 lab-guestbook
  title      text not null,
  env_note   text,                                            -- 只写环境搭建与授权范围
  objectives text,
  rubric     jsonb,
  lesson_id  text references public.lessons(id) on delete set null
);

create table if not exists public.lab_submissions (
  id           uuid primary key default gen_random_uuid(),
  lab_id       text not null references public.labs(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  repo_url     text,
  report_url   text,
  self_check   jsonb,
  status       text not null default 'submitted' check (status in ('submitted','reviewed','needs_revision')),
  reviewer_id  uuid references auth.users(id),
  feedback     text,
  submitted_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  body         text,
  published_at timestamptz
);

-- ============ 辅助函数 ============
create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('editor','admin'));
$$;

-- 新用户自动建 profile
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 勾选授权声明
create or replace function public.sign_consent() returns void
language sql security definer set search_path = public as $$
  update public.profiles set consent_signed_at = coalesce(consent_signed_at, now()) where id = auth.uid();
$$;

-- 判分：前端只提交答案，由数据库函数判分并返回结果，避免直接看到 answer 列。
-- p_answers 形如 {"<question_id>": "A"} 或 {"<question_id>": ["A","C"]}；
-- 单选/判断题比较值是否相等，多选题比较集合是否相等。
-- 得分 = 答对题数 / 总题数 * 100（取整）。
create or replace function public.submit_quiz_attempt(p_quiz_id text, p_answers jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_uid     uuid := auth.uid();
  v_quiz    public.quizzes%rowtype;
  v_total   int;
  v_correct int := 0;
  v_score   int;
  v_passed  boolean;
  v_used    int;
  v_detail  jsonb := '[]'::jsonb;
  q         record;
  given     jsonb;
  ok        boolean;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  select * into v_quiz from public.quizzes where id = p_quiz_id;
  if not found then raise exception 'quiz not found'; end if;

  select count(*) into v_used from public.quiz_attempts where quiz_id = p_quiz_id and user_id = v_uid;
  if v_quiz.max_attempts is not null and v_used >= v_quiz.max_attempts then
    raise exception 'max attempts reached';
  end if;

  select count(*) into v_total from public.quiz_questions where quiz_id = p_quiz_id;
  if v_total = 0 then raise exception 'quiz has no questions'; end if;

  for q in select * from public.quiz_questions where quiz_id = p_quiz_id order by sort_order loop
    given := p_answers -> q.id::text;
    if given is null then
      ok := false;
    elsif q.type = 'multi' and jsonb_typeof(given) = 'array' and jsonb_typeof(q.answer) = 'array' then
      ok := (given @> q.answer) and (q.answer @> given);
    else
      ok := (given = q.answer);
    end if;
    if ok then v_correct := v_correct + 1; end if;
    v_detail := v_detail || jsonb_build_object('question_id', q.id, 'correct', ok, 'explanation', q.explanation);
  end loop;

  v_score  := (v_correct * 100) / v_total;
  v_passed := v_score >= v_quiz.pass_score;

  insert into public.quiz_attempts (quiz_id, user_id, answers, score, passed)
  values (p_quiz_id, v_uid, p_answers, v_score, v_passed);

  -- 伦理门槛：测验通过且已勾选授权声明 -> 写入 ethics_passed_at
  if v_quiz.is_gate and v_passed then
    update public.profiles
       set ethics_passed_at = coalesce(ethics_passed_at, now())
     where id = v_uid and consent_signed_at is not null;
  end if;

  return jsonb_build_object('score', v_score, 'passed', v_passed, 'detail', v_detail);
end $$;

-- 编辑/管理员审阅实验提交
create or replace function public.review_lab_submission(p_id uuid, p_status text, p_feedback text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_editor() then raise exception 'forbidden'; end if;
  if p_status not in ('reviewed','needs_revision') then raise exception 'bad status'; end if;
  update public.lab_submissions
     set status = p_status, feedback = p_feedback, reviewer_id = auth.uid()
   where id = p_id;
end $$;

-- 「完成」= 学员确认看完视频 + 自测达到及格线（没有测验的只需确认）
create or replace function public.enforce_lesson_done() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if new.status = 'done' then
    if new.video_confirmed_at is null then
      raise exception 'confirm the video first';
    end if;
    if exists (select 1 from public.quizzes z where z.lesson_id = new.lesson_id)
       and not exists (
         select 1 from public.quiz_attempts a join public.quizzes z on z.id = a.quiz_id
          where z.lesson_id = new.lesson_id and a.user_id = new.user_id and a.passed) then
      raise exception 'pass the quiz first';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists progress_enforce_done on public.progress;
create trigger progress_enforce_done before insert or update on public.progress
  for each row execute function public.enforce_lesson_done();

-- ============ 行级权限（RLS） ============
alter table public.modules         enable row level security;
alter table public.lessons         enable row level security;
alter table public.paths           enable row level security;
alter table public.path_items      enable row level security;
alter table public.profiles        enable row level security;
alter table public.progress        enable row level security;
alter table public.quizzes         enable row level security;
alter table public.quiz_questions  enable row level security;
alter table public.quiz_attempts   enable row level security;
alter table public.labs            enable row level security;
alter table public.lab_submissions enable row level security;
alter table public.announcements   enable row level security;

-- 内容表：所有人只读（写入走 service_role 的同步脚本）
create policy modules_read    on public.modules    for select using (true);
create policy lessons_read    on public.lessons    for select using (true);
create policy paths_read      on public.paths      for select using (true);
create policy path_items_read on public.path_items for select using (true);
create policy quizzes_read    on public.quizzes    for select using (true);
create policy labs_read       on public.labs       for select using (true);
create policy announcements_read on public.announcements for select using (published_at is not null and published_at <= now());

-- profiles：本人可读；本人只能改 nickname（列级授权，见下）
create policy profiles_select_own on public.profiles for select using (id = auth.uid() or public.is_editor());
create policy profiles_update_own on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- progress：只能读写自己的
create policy progress_select_own on public.progress for select using (user_id = auth.uid());
create policy progress_insert_own on public.progress for insert with check (user_id = auth.uid());
create policy progress_update_own on public.progress for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 题目：允许读取，但 answer / explanation 列不授权给前端（列级授权）
create policy quiz_questions_read on public.quiz_questions for select using (true);

-- 测验记录：只能读自己的；写入只能通过 submit_quiz_attempt()
create policy quiz_attempts_select_own on public.quiz_attempts for select using (user_id = auth.uid());

-- 实验提交：本人读写自己的（改动仅限链接与自查），编辑/管理员可审阅
create policy lab_sub_select on public.lab_submissions for select using (user_id = auth.uid() or public.is_editor());
create policy lab_sub_insert on public.lab_submissions for insert with check (user_id = auth.uid() and status = 'submitted');
create policy lab_sub_update_own on public.lab_submissions for update
  using (user_id = auth.uid() and status = 'needs_revision')
  with check (user_id = auth.uid() and status = 'submitted');   -- 学员修改后重新提交
-- 编辑/管理员审阅走 review_lab_submission()，不直接开放 update

-- 列级授权
revoke all on public.profiles, public.quiz_questions, public.quiz_attempts from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (nickname) on public.profiles to authenticated;
grant select (id, quiz_id, type, stem, options, sort_order) on public.quiz_questions to anon, authenticated;
grant select on public.quiz_attempts to authenticated;

grant select on public.modules, public.lessons, public.paths, public.path_items,
                public.quizzes, public.labs, public.announcements to anon, authenticated;
grant select, insert, update on public.progress to authenticated;
revoke all on public.lab_submissions from anon, authenticated;
grant select on public.lab_submissions to authenticated;
grant insert (lab_id, user_id, repo_url, report_url, self_check, status) on public.lab_submissions to authenticated;
grant update (repo_url, report_url, self_check, status) on public.lab_submissions to authenticated;

grant execute on function public.submit_quiz_attempt(text, jsonb) to authenticated;
grant execute on function public.sign_consent() to authenticated;
grant execute on function public.review_lab_submission(uuid, text, text) to authenticated;
