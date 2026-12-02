# 网络安全初学者自学站（方案二「结构化自学站」第一版骨架）

依据设计文档 `../plan2-implementation.md`。技术栈：Docusaurus 3（Node ≥ 20）。本期**不接 Supabase、不部署、不含任何账号**；进度用浏览器 localStorage 占位，数据库只提供 SQL。

## 本地启动

```bash
cd /workspace/xiaodi-course/site
npm install          # 首次
npm start            # 开发服务器 http://localhost:3000 （会先同步 frontmatter）
npm run build        # 生产构建 → build/（可再 npm run serve 预览）
npm run check        # 内容底线自检（frontmatter 字段、B 站外链、进阶折叠、无代码块）
npm run db:sqlite    # 建本地 SQLite：db/local/xiaodi.sqlite（schema + 种子数据）
```

## 目录结构

```
site/
├─ docusaurus.config.js      # 4 个 docs 实例：/modules /ethics /labs /kb
├─ data/curriculum.mjs       # 课程数据单一来源（18 模块、M01/M03/M16 课时、路径、伦理单元）
├─ scripts/
│   ├─ generate-content.mjs  # 由 curriculum 生成模块页/课时页（默认不覆盖已有文件，--force 才覆盖）
│   ├─ sync-lessons.mjs      # frontmatter → src/data/*.json + db/seed/seed.sql（prestart/prebuild 自动跑）
│   ├─ check-content.mjs     # 内容底线自检
│   └─ init-sqlite.mjs       # 建本地 SQLite
├─ docs-modules/             # /modules：overview + m01..m18（每个 index.mdx 是模块页，其余是课时页）
├─ docs-ethics/              # /ethics：总览 + e00–e03 + q-ethics（授权声明 + 测验占位）
├─ docs-labs/                # /labs：总览 + lab-guestbook（结课作业）
├─ docs-kb/                  # /kb：术语表、常见误区、推荐阅读
├─ src/pages/                # / 首页、/paths 学习路径、/me 我的学习（占位）、/about 关于与版权
├─ src/components/           # LessonHeader / ModuleOverview / AdvancedGate / EthicsConsent …（已全局注册给 MDX）
├─ db/supabase/migrations/0001_init.sql   # Supabase 迁移：第 4 节全部 12 张表 + RLS + 判分函数
├─ db/sqlite/schema.sql      # 同结构的 SQLite 版
├─ db/seed/seed.sql          # 自动生成的种子（Postgres/SQLite 通用 upsert）
└─ src/data/                 # 自动生成：lessons.json / modules.json
```

## 已完成（第一期骨架）

| 内容 | 数量 |
| --- | --- |
| 首页、学习路径、我的学习（占位）、关于 | 4 个页面 |
| 模块页 M01–M18（含进阶 M12–M15） | 18 |
| 伦理单元 e00–e03 + q-ethics（授权声明 + 测验占位） | 4 + 1 |
| M01 基础入门课时页（draft） | 11 |
| M03 安全开发课时页（draft） | 19 |
| M16 蓝队课时骨架（stub，含 3 篇「计划写成完整样板」标记） | 16 |
| m04-intro Web 安全概念导读（stub，含 OWASP 类别提纲） | 1 |
| 实验：总览 + lab-guestbook；知识库：总览 + 3 页 | 2 + 4 |
| 课时页模板：文档 1.3 节全部 frontmatter 字段 + 固定五段正文 | ✔ |
| 进阶模块默认折叠：侧边栏默认收起（带 🔒），页面内容由 `AdvancedGate` 门控 | ✔ |
| 数据库：Supabase 迁移 + SQLite schema + 种子 | ✔ |

## 内容底线（文档要求，已在模板和自检里落实）

1. 视频只外链 B 站正版合集 `BV123yAYMEwb`；分 P 号统一占位 `?p=__` 且 `videoVerified: false`（页面明确提示 TODO），**没有编造任何分 P 链接**。
2. 练习只写授权环境，实验页只写目标和完成标准。
3. 课时页不写利用步骤 / PoC / payload（`npm run check` 会拦截代码块）。
4. 进阶模块默认折叠，需「勾选授权声明 + 伦理测验通过」才显示课时列表。

## 未完成 / 下一步（TODO）

- **分 P 号核对**：逐条点开 B 站合集，核对后把每页 `videoUrl` 改成 `?p=N` 并设 `videoVerified: true`。
- **课时正文**：全部课时页的摘要 / 核心概念 / 防御要点 / 3–5 道自测题 / 延伸阅读仍是 TODO 占位；M16 的 d213、d224、d238 要写成完整样板。
- **伦理测验**：10 题题库未写；目前 `/ethics/q-ethics` 只有授权声明勾选 + 「（开发占位）标记已通过」开关，**不是真实测验**。
- **登录与数据库**：未接入。`/me` 与进度、解锁状态存在 localStorage；接入 Supabase（或 PocketBase / FastAPI+SQLite）后，把 `src/components/storage.js` 换成真实读写；测验组件、判分（`submit_quiz_attempt`）、实验提交表单与审阅页未做。
- **SQL 未在真实 Postgres 上执行**：Supabase 迁移只做了语法解析校验；SQLite 版已实际建库并导入种子。接入前请在 Supabase 本地环境（`supabase db reset`）跑一遍。
- 搜索、移动端适配细查、部署（`docusaurus.config.js` 的 `url` 现为 localhost）、关于页联系方式、M02/M04–M15/M17/M18 的课时目录（逐讲核对后补）。
- 进阶模块的折叠是**前端展示层**的软门槛（localStorage），侧边栏条目仍可见；真正的解锁需 `profiles.ethics_passed_at`（服务端）。

## 与设计文档的偏离 / 文档未规定处的选择

- 模块页 frontmatter 用 `moduleId`（而不是 `id: M01`），因为 Docusaurus 的 `id` 会改变文档路由并破坏文件夹 `index` 的分类链接；其余字段（`title`、`courseDays`、`visibility`、`summary`、`prerequisites`、`lessons`、`unlockRule`）照文档。
- `lessons` 表新增可空列 `course_day_end`（合并分 P 时存结束日；`course_day` 存起始日）。其余 12 张表的列与文档一致。
- `quizzes.pass_score` 文档未给默认值，选 60（伦理测验种子设为 100，即满分）。
- M18「目录末尾 4 讲」文档未给课程日编号，暂用 241–244 占位并标 TODO。
- M03 课时标题加了语言前缀（如「PHP 应用：」「JS 应用：」「JavaEE 应用：」）；`m03-d23` 用文档模板示例标题。`videoDuration` 来自 `../catalog.tsv` 的公开目录时长（仅 1–40 天，序号与课程日一致）；M16 的时长未核对，留空。
- 学习目标 / 防御要点是带 TODO 的占位文字（文档要求 3–5 条「学完能解释什么」，需看视频后自写）。
- 课时 `prerequisites` 默认设为同模块前一课。
- 文档对 `/labs` 的「提交入口」、`/kb` 的内容只给了栏目名，这里做了最小占位页。
- 额外生成了 M16 的 16 个骨架页和 `m04-intro`（文档 3.2 / 3.3 节要求，但任务简报只点名 M01 + M03）。
