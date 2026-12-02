import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import lessons from '../data/lessons.json';
import modules from '../data/modules.json';
import { VisBadge, AdvancedGate, StatusBadge } from '../components';

// 路径定义与 data/curriculum.mjs 的 paths 保持一致（这里只做展示）
const paths = [
  { id: 'p-beginner', title: '初学者主路径', visibility: 'core', description: '伦理单元 → 基础入门 → 安全开发 → 结课作业。',
    steps: [
      { label: 'E00 入站须知', to: '/ethics/e00' }, { label: 'E01 法律与授权', to: '/ethics/e01' },
      { label: 'E02 靶场与实验边界', to: '/ethics/e02' }, { label: 'E03 负责任披露与 SRC 规则', to: '/ethics/e03' },
      { module: 'M01' }, { module: 'M03' }, { label: '结课作业 lab-guestbook', to: '/labs/lab-guestbook' },
    ] },
  { id: 'p-appsec', title: '应用安全路径', visibility: 'elective', description: '主路径之后选修；第一期只有目录和 1 篇 Web 概念导读。',
    steps: ['M02', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10', 'M11', 'M17'].map((m) => ({ module: m })) },
  { id: 'p-blue', title: '蓝队路径', visibility: 'core', description: '应急响应、日志分析、检测规则与溯源报告。第一期为 16 个课时骨架。',
    steps: [{ module: 'M16' }] },
  { id: 'p-advanced', title: '进阶路径（折叠）', visibility: 'advanced', description: '进阶对抗类模块：需要先通过伦理测验并勾选授权声明；页面只放概念摘要与防御 / 检测要点。',
    steps: ['M12', 'M13', 'M14', 'M15'].map((m) => ({ module: m })), gated: true },
];

function Step({ s }) {
  if (!s.module) return <li><Link to={s.to}>{s.label}</Link></li>;
  const m = modules.find((x) => x.id === s.module);
  const ls = lessons.filter((l) => l.module === s.module);
  return (
    <li>
      <Link to={m.path}>{m.id} {m.title}</Link>（课程日 {m.days}）<VisBadge v={m.visibility} />
      {ls.length > 0 ? (
        <details style={{ margin: '.3rem 0 .6rem' }}>
          <summary>展开 {ls.length} 个课时</summary>
          <ul>
            {ls.map((l) => (
              <li key={l.id}><Link to={l.path}>{l.title}</Link>{l.optional && '（选看）'} <StatusBadge s={l.contentStatus} /></li>
            ))}
          </ul>
        </details>
      ) : <small> —— 第一期仅目录</small>}
    </li>
  );
}

export default function Paths() {
  return (
    <Layout title="学习路径">
      <main className="container margin-vert--lg">
        <h1>学习路径</h1>
        <p>课时「完成」= 自己确认看完视频 + 自测达到及格线（没有测验的只需确认）。不追踪 B 站播放数据。</p>
        {paths.map((p) => (
          <section key={p.id} className="xd-box">
            <h2 id={p.id} style={{ marginTop: 0 }}>{p.title} <VisBadge v={p.visibility} /></h2>
            <p>{p.description}</p>
            {p.gated ? (
              <AdvancedGate>
                <ol>{p.steps.map((s, i) => <Step key={i} s={s} />)}</ol>
              </AdvancedGate>
            ) : (
              <ol>{p.steps.map((s, i) => <Step key={i} s={s} />)}</ol>
            )}
          </section>
        ))}
      </main>
    </Layout>
  );
}
