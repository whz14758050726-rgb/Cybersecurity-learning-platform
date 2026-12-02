import React from 'react';
import Link from '@docusaurus/Link';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import lessonsData from '@site/src/data/lessons.json';
import modulesData from '@site/src/data/modules.json';
import { useEthics, useProgress } from './storage';

const VIS = { core: '核心', elective: '选修', advanced: '进阶（折叠）' };
const STATUS = { stub: 'stub 骨架', draft: 'draft 草稿', reviewed: 'reviewed 已审' };
const BASE_VIDEO = 'https://www.bilibili.com/video/BV123yAYMEwb/';
const LEVEL = { 1: '入门', 2: '进阶', 3: '高阶' };

const lessonById = Object.fromEntries(lessonsData.map((l) => [l.id, l]));

export function VisBadge({ v }) { return <span className={`xd-badge ${v}`}>{VIS[v] || v}</span>; }
export function StatusBadge({ s }) { return <span className={`xd-badge ${s}`}>{STATUS[s] || s}</span>; }

// ---------- 进阶折叠门：伦理测验通过 + 授权声明后才显示 ----------
export function AdvancedGate({ children }) {
  const { unlocked, ready } = useEthics();
  if (ready && unlocked) return <>{children}</>;
  return (
    <div className="xd-box locked">
      <strong>🔒 进阶内容默认折叠</strong>
      <p>
        这部分需要先完成<Link to="/ethics/q-ethics">伦理测验并勾选授权声明</Link>后才显示课时列表。
        解锁不会增加任何操作细节——进阶课时页本身也只放概念摘要与防御 / 检测要点。
      </p>
    </div>
  );
}

// ---------- 课时页 ----------
export function LessonHeader() {
  const { frontMatter: fm } = useDoc();
  const day = Array.isArray(fm.courseDay) ? `${fm.courseDay[0]}–${fm.courseDay[1]}` : fm.courseDay;
  const placeholder = !fm.videoUrl || String(fm.videoUrl).includes('p=__') || !fm.videoVerified;
  const videoHref = String(fm.videoUrl || BASE_VIDEO).replace(/\?p=__.*$/, '');
  return (
    <div className="xd-box">
      <div className="badge-row">
        <VisBadge v={fm.visibility} />
        <StatusBadge s={fm.contentStatus} />
        <span className="xd-badge">{fm.module}</span>
        <span className="xd-badge">第 {day} 天</span>
        <span className="xd-badge">难度：{LEVEL[fm.level] || fm.level}</span>
        <span className="xd-badge">约 {fm.estimatedMinutes} 分钟</span>
        {fm.optional && <span className="xd-badge">选看</span>}
      </div>
      <p>
        <strong>视频（外链 B 站正版）：</strong>
        <a href={videoHref} target="_blank" rel="noopener noreferrer">【小迪安全】全栈网络安全 V2024（完）</a>
        {fm.videoDuration ? `，本讲时长 ${fm.videoDuration}` : ''}
        {placeholder && <> —— <em>TODO：分 P 号待核对，当前链接指向合集首页，请在合集目录中找到第 {day} 天</em></>}
      </p>
      {fm.prerequisites?.length > 0 && (
        <p>
          <strong>前置：</strong>
          {fm.prerequisites.map((p, i) => (
            <span key={p}>{i > 0 && '、'}{lessonById[p] ? <Link to={lessonById[p].path}>{p}</Link> : p}</span>
          ))}
        </p>
      )}
      <strong>学完能解释</strong>
      <ul>{(fm.objectives || []).map((o) => <li key={o}>{o}</li>)}</ul>
      <strong>防御 / 检测要点</strong>
      <ul>{(fm.defenseFocus || []).map((o) => <li key={o}>{o}</li>)}</ul>
      {fm.keywords?.length > 0 && <p><strong>关键词：</strong>{fm.keywords.join(' · ')}</p>}
      <p style={{ marginBottom: 0 }}>
        <small>练习（如有）只在自建或明确授权的环境进行。{fm.labId && <> 关联实验：<Link to={`/labs/${fm.labId}`}>{fm.labId}</Link></>}</small>
      </p>
    </div>
  );
}

export function QuizPlaceholder() {
  const { frontMatter: fm } = useDoc();
  return (
    <div className="xd-box todo">
      <strong>📝 自测（占位）</strong>
      <p style={{ marginBottom: 0 }}>
        TODO：每篇 3–5 道自测题（单选 / 多选 / 判断）。{fm.quizId ? <>quizId：<code>{fm.quizId}</code>。</> : '本讲暂无测验。'}
        题库与判分将由数据库函数完成（见 <code>db/supabase/migrations/0001_init.sql</code>），前端不会拿到答案。
      </p>
    </div>
  );
}

// 进度：学员自己确认看完；不追踪 B 站播放数据（本期存 localStorage）
export function LessonProgress() {
  const { frontMatter: fm } = useDoc();
  const { progress, ready, setLesson } = useProgress();
  const cur = progress[fm.id] || { status: 'not_started' };
  const hasQuiz = !!fm.quizId;
  return (
    <div className="xd-box">
      <strong>我的进度（本机 localStorage 占位）：</strong>{' '}
      {ready ? { not_started: '未开始', watching: '学习中', done: '已完成' }[cur.status] : '…'}
      <div style={{ marginTop: '.5rem', display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
        <button className="button button--sm button--secondary" onClick={() => setLesson(fm.id, { status: 'watching' })}>标记学习中</button>
        <button
          className="button button--sm button--primary"
          onClick={() => setLesson(fm.id, { status: 'done', videoConfirmedAt: new Date().toISOString() })}
        >我已看完视频{hasQuiz ? '（测验接入后还需达到及格线）' : ''}，标记完成</button>
        <button className="button button--sm button--link" onClick={() => setLesson(fm.id, { status: 'not_started', videoConfirmedAt: null })}>重置</button>
      </div>
    </div>
  );
}

// ---------- 模块页 ----------
export function ModuleOverview() {
  const { frontMatter: fm } = useDoc();
  const { progress } = useProgress();
  const days = Array.isArray(fm.courseDays) ? (fm.courseDays[0] === fm.courseDays[1] ? `${fm.courseDays[0]}` : `${fm.courseDays[0]}–${fm.courseDays[1]}`) : fm.courseDays;
  const items = (fm.lessons || []).map((id) => lessonById[id]).filter(Boolean);
  const mod = modulesData.find((m) => m.id === fm.moduleId);
  const required = items.filter((l) => !l.optional);
  const done = required.filter((l) => progress[l.id]?.status === 'done').length;
  const pct = required.length ? Math.round((done / required.length) * 100) : 0;
  return (
    <>
      <div className="badge-row">
        <VisBadge v={fm.visibility} />
        <span className="xd-badge">{fm.moduleId}</span>
        <span className="xd-badge">课程日 {days}{fm.courseDaysTodo ? '（TODO 核对）' : ''}</span>
        <span className="xd-badge">路径：{fm.pathBelongs}</span>
        <span className="xd-badge">第一期：{fm.phase1Status}</span>
      </div>
      <p>{fm.summary}</p>
      {fm.prerequisites?.length > 0 && <p><strong>建议前置模块：</strong>{fm.prerequisites.map((p, i) => <span key={p}>{i > 0 && '、'}<Link to={`/modules/${p.toLowerCase()}`}>{p}</Link></span>)}</p>}
      {fm.unlockRule && <p><small>解锁规则：<code>{fm.unlockRule}</code>（伦理测验通过 + 授权声明）</small></p>}
      {items.length > 0 ? (
        <>
          <p>模块进度（必修课时完成比例，本机）：{done}/{required.length}</p>
          <div className="xd-progress-bar"><div style={{ width: `${pct}%` }} /></div>
          <h2>课时列表</h2>
          <table>
            <thead><tr><th>课程日</th><th>课时</th><th>状态</th><th>我的进度</th></tr></thead>
            <tbody>
              {items.map((l) => (
                <tr key={l.id}>
                  <td>{l.courseDay}{l.courseDayEnd ? `–${l.courseDayEnd}` : ''}</td>
                  <td><Link to={l.path}>{l.title}</Link>{l.optional && ' （选看）'}</td>
                  <td><StatusBadge s={l.contentStatus} /></td>
                  <td>{{ done: '✅', watching: '⏳' }[progress[l.id]?.status] || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <div className="xd-box todo">
          <strong>目录（课时页第一期不做）</strong>
          <p>
            本模块对应课程第 {days} 天{mod?.daysTodo ? '（课程日编号文档未给出，TODO：核对）' : ''}，共 {Array.isArray(fm.courseDays) ? fm.courseDays[1] - fm.courseDays[0] + 1 : 1} 讲。
            TODO：逐讲核对分 P 目录后补「课时目录」，课时页在第二期按需展开。
          </p>
          <p style={{ marginBottom: 0 }}>视频：<a href={BASE_VIDEO} target="_blank" rel="noopener noreferrer">B 站合集（外链）</a></p>
        </div>
      )}
    </>
  );
}

export function ModuleTable() {
  return (
    <table>
      <thead><tr><th>编号</th><th>模块</th><th>课程日</th><th>可见性</th><th>路径归属</th><th>第一期状态</th></tr></thead>
      <tbody>
        {modulesData.map((m) => (
          <tr key={m.id}>
            <td>{m.id}</td>
            <td><Link to={m.path}>{m.visibility === 'advanced' ? '🔒 ' : ''}{m.title}</Link></td>
            <td>{m.days}{m.daysTodo ? '*' : ''}</td>
            <td><VisBadge v={m.visibility} /></td>
            <td>{m.pathBelongs}</td>
            <td>{m.phase1}（课时页 {m.lessonCount}）</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ---------- 伦理单元：授权声明 + 解锁（占位实现） ----------
export function EthicsConsent() {
  const { state, ready, unlocked, update, reset } = useEthics();
  return (
    <div className="xd-box">
      <h3>授权声明（占位实现，仅存本机 localStorage）</h3>
      <label style={{ display: 'block', marginBottom: '.5rem' }}>
        <input
          type="checkbox"
          checked={!!state.consentSignedAt}
          onChange={(e) => update({ consentSignedAt: e.target.checked ? new Date().toISOString() : null })}
        />{' '}
        我承诺：只在自建环境或获得明确书面授权的目标上练习与测试，不对学校、公司或他人系统「试一下」，不传播攻击工具与利用代码。
      </label>
      <div className="xd-box todo">
        <strong>伦理测验（占位）</strong>
        <p>TODO：10 道伦理题，满分才通过，答案由服务端判分。当前仅有下面的开发用开关，<strong>不代表真实测验</strong>。</p>
        <button className="button button--sm button--secondary" onClick={() => update({ passedAt: new Date().toISOString() })}>
          （开发占位）标记伦理测验已通过
        </button>
      </div>
      <p>
        当前状态：{ready ? (unlocked ? '✅ 已解锁进阶内容折叠区' : '🔒 未解锁（需要：勾选声明 + 通过测验）') : '…'}{' '}
        <button className="button button--sm button--link" onClick={reset}>重置</button>
      </p>
    </div>
  );
}
