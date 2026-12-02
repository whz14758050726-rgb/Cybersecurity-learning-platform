import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Link from '@docusaurus/Link';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import lessonsData from '@site/src/data/lessons.json';
import modulesData from '@site/src/data/modules.json';
import { parseClock, videoUrlAt } from '@site/src/lib/clock.mjs';
import { useProgress, useSegments } from './storage';

const VIS = { core: '必学', elective: '选学', advanced: '进阶' };
const STATUS = { stub: '笔记还没写', draft: '笔记是初稿', reviewed: '笔记已检查' };
const BASE_VIDEO = 'https://www.bilibili.com/video/BV123yAYMEwb/';
const LEVEL = { 1: '入门', 2: '进阶', 3: '高阶' };

const lessonById = Object.fromEntries(lessonsData.map((l) => [l.id, l]));

export function DoneCheckbox({ lessonId, label }) {
  const uid = useId();
  const { progress, setLesson } = useProgress();
  const done = progress[lessonId]?.status === 'done';
  return (
    <label htmlFor={uid} onClick={(e) => e.stopPropagation()}>
      <input
        id={uid}
        type="checkbox"
        checked={!!done}
        aria-label={label || '已学完'}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          e.stopPropagation();
          setLesson(
            lessonId,
            e.target.checked
              ? { status: 'done', videoConfirmedAt: new Date().toISOString() }
              : { status: 'not_started', videoConfirmedAt: null },
          );
        }}
      />
      {label ? ` ${label}` : null}
    </label>
  );
}

export function VisBadge({ v }) { return <span className={`xd-badge ${v}`}>{VIS[v] || v}</span>; }
export function StatusBadge({ s }) { return <span className={`xd-badge ${s}`}>{STATUS[s] || s}</span>; }

export function AdvancedGate({ children }) {
  return <>{children}</>;
}

// ---------- 课时页 ----------
export function LessonHeader() {
  const { frontMatter: fm } = useDoc();
  const moments = Array.isArray(fm.keyMoments) ? fm.keyMoments : [];
  const count = moments.length;
  const { checked } = useSegments(fm.id, count);
  const watched = moments.filter((_, index) => checked[index] === true).length;
  const progressLabel = useId();
  const day = Array.isArray(fm.courseDay) ? `${fm.courseDay[0]}–${fm.courseDay[1]}` : fm.courseDay;
  const videoUrl = String(fm.videoUrl || '');
  const partMatch = videoUrl.match(/[?&]p=(\d+)/);
  const verified = !!fm.videoVerified && !!partMatch;
  const videoHref = verified ? videoUrl : BASE_VIDEO;
  const linkText = verified
    ? `B 站合集第 ${partMatch[1]} 集${fm.videoTitle ? '：' + fm.videoTitle : ''}`
    : 'B 站合集';
  return (
    <div className="xd-box">
      {fm.id && <p style={{ marginTop: 0 }}><DoneCheckbox lessonId={fm.id} label="已学完" /></p>}
      {count > 0 && (
        <div className="xd-lesson-segments">
          <span id={progressLabel}>本课进度：{watched}/{count} 段已看完</span>
          <div className="xd-progress-bar" role="progressbar" aria-labelledby={progressLabel}
            aria-valuemin={0} aria-valuemax={count} aria-valuenow={watched}>
            <div style={{ width: `${watched / count * 100}%` }} />
          </div>
        </div>
      )}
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
        <strong>视频：</strong>
        <a href={videoHref} target="_blank" rel="noopener noreferrer">{linkText}</a>
        {fm.videoDuration ? `，视频长 ${fm.videoDuration}` : ''}
        {!verified && '（对应集数还没核对）'}
      </p>
      {fm.prerequisites?.length > 0 && (
        <p>
          <strong>建议先看</strong>{' '}
          {fm.prerequisites.map((p, i) => (
            <span key={p}>{i > 0 && '、'}{lessonById[p] ? <Link to={lessonById[p].path}>{p}</Link> : p}</span>
          ))}
        </p>
      )}
      <strong>看完你应该能</strong>
      <ul>{(fm.objectives || []).map((o) => <li key={o}>{o}</li>)}</ul>
      {fm.keyPoints?.length > 0 && (
        <ul>{fm.keyPoints.map((o) => <li key={o}>{o}</li>)}</ul>
      )}
      {fm.keywords?.length > 0 && <p><strong>关键词：</strong>{fm.keywords.join(' · ')}</p>}
      {fm.labId && (
        <p style={{ marginBottom: 0 }}>
          <small>配套实验 <Link to={`/labs/${fm.labId}`}>{fm.labId}</Link></small>
        </p>
      )}
    </div>
  );
}

export function QuizPlaceholder() {
  const { frontMatter: fm } = useDoc();
  return (
    <div className="xd-box todo">
      <strong>📝 自测题</strong>
      <p style={{ marginBottom: 0 }}>
        计划每课放 3–5 题，有单选、多选和判断题。{fm.quizId ? <>题组编号 <code>{fm.quizId}</code>。</> : '这节课还没有自测题。'}
        以后答完题，网站会在后台判分。
      </p>
    </div>
  );
}

export function Figure({ src, alt }) {
  const url = useBaseUrl(src);
  return <figure className="xd-lesson-figure"><img src={url} alt={alt} loading="lazy" /></figure>;
}

function MomentDrawer({ moment, onClose }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const heading = useId();

  useLayoutEffect(() => {
    if (moment) {
      const drawer = dialog.current;
      drawer.showModal();
      closeButton.current.focus();
      // Flush the off-screen position before starting the slide transition.
      drawer.getBoundingClientRect();
      drawer.dataset.visible = 'true';
    }
  }, [moment]);

  if (!moment) return null;
  return (
    <dialog ref={dialog} className="xd-moment-drawer" role="dialog" aria-modal="true"
      aria-labelledby={heading} onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
      <div className="xd-moment-panel">
        <button ref={closeButton} type="button" aria-label="关闭时间段详情"
          onClick={() => dialog.current.close()}>✕</button>
        <h3 id={heading}>{moment.title}</h3>
        <p className="xd-moment-drawer-time">{moment.start}{moment.end && `–${moment.end}`}</p>
        {moment.detail.trim().split(/\n[ \t]*\n/).map((paragraph, index) => (
          <p className="xd-moment-detail" key={index}>{paragraph}</p>
        ))}
        <a className="xd-moment-drawer-link" href={moment.href} target="_blank" rel="noopener noreferrer">去 B 站这一段看</a>
      </div>
    </dialog>
  );
}

export function KeyMoments() {
  const { frontMatter: fm } = useDoc();
  const moments = Array.isArray(fm.keyMoments) ? fm.keyMoments : [];
  const { checked, setSegment } = useSegments(fm.id, moments.length);
  const [selected, setSelected] = useState(null);
  const trigger = useRef(null);
  if (!fm.videoVerified || !fm.videoUrl || moments.length === 0) return null;
  return (
    <>
      <ul className="xd-moments">
        {moments.map((m, index) => {
          const sec = parseClock(m.start);
          const href = sec == null ? fm.videoUrl : videoUrlAt(fm.videoUrl, sec);
          const hasDetail = typeof m.detail === 'string' && m.detail.trim();
          return (
            <li key={index}>
              <div className="xd-moment-row">
                <input type="checkbox" checked={checked[index] === true}
                  aria-label={`标记已看完：${m.start} ${m.title}`}
                  onChange={(event) => setSegment(index, event.target.checked)} />
                {hasDetail ? (
                  <button className="xd-moment-title" type="button" aria-haspopup="dialog"
                    onClick={(event) => {
                      trigger.current = event.currentTarget;
                      setSelected({ ...m, href });
                    }}>{m.title}</button>
                ) : <span>{m.title}</span>}
                <a className="xd-moment-time" href={href} target="_blank" rel="noopener noreferrer"
                  aria-label={`去 B 站看 ${m.start} ${m.title}`}>{m.start}</a>
              </div>
              {!hasDetail && m.note && <div className="xd-moment-note">{m.note}</div>}
            </li>
          );
        })}
      </ul>
      <MomentDrawer moment={selected} onClose={() => {
        setSelected(null);
        trigger.current?.focus();
      }} />
    </>
  );
}

export function LessonProgress() {
  const { frontMatter: fm } = useDoc();
  if (!fm.id) return null;
  return (
    <div className="xd-box">
      <DoneCheckbox lessonId={fm.id} label="已学完" />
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
        <span className="xd-badge">第 {days} 天{fm.courseDaysTodo ? '（天数还没核对）' : ''}</span>
        <span className="xd-badge">学习路线 · {fm.pathBelongs}</span>
        <span className="xd-badge">目前 · {fm.phase1Status}</span>
      </div>
      <p>{fm.summary}</p>
      {fm.prerequisites?.length > 0 && <p><strong>建议先学</strong> {fm.prerequisites.map((p, i) => <span key={p}>{i > 0 && '、'}<Link to={`/modules/${p.toLowerCase()}`}>{p}</Link></span>)}</p>}
      {items.length > 0 ? (
        <>
          <p>这台设备上已学完的必学课有 {done}/{required.length} 节</p>
          <div className="xd-progress-bar"><div style={{ width: `${pct}%` }} /></div>
          <h2>课时目录</h2>
          <table>
            <thead><tr><th>学完</th><th>第几天</th><th>课时</th><th>笔记状态</th><th>我的进度</th></tr></thead>
            <tbody>
              {items.map((l) => (
                <tr key={l.id}>
                  <td><DoneCheckbox lessonId={l.id} /></td>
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
          <strong>目前只有目录</strong>
          <p>
            这组课对应第 {days} 天{mod?.daysTodo ? '（原目录没写天数，这里先暂记）' : ''}，共 {Array.isArray(fm.courseDays) ? fm.courseDays[1] - fm.courseDays[0] + 1 : 1} 讲。
            核对每讲在 B 站合集里对应哪一集后，会补上课时目录。第二期会按需要补课时页。
          </p>
          <p style={{ marginBottom: 0 }}>视频：<a href={BASE_VIDEO} target="_blank" rel="noopener noreferrer">B 站合集</a></p>
        </div>
      )}
    </>
  );
}

export function ModuleTable() {
  return (
    <table>
      <thead><tr><th>编号</th><th>模块</th><th>第几天</th><th>怎么选</th><th>学习路线</th><th>现在有什么</th></tr></thead>
      <tbody>
        {modulesData.map((m) => (
          <tr key={m.id}>
            <td>{m.id}</td>
            <td><Link to={m.path}>{m.title}</Link></td>
            <td>{m.days}{m.daysTodo ? '*' : ''}</td>
            <td><VisBadge v={m.visibility} /></td>
            <td>{m.pathBelongs}</td>
            <td>{m.phase1}（{m.lessonCount} 个课时页）</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function EthicsConsent() {
  return null;
}
