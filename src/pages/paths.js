import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import lessons from '../data/lessons.json';
import modules from '../data/modules.json';
import { VisBadge, StatusBadge } from '../components';

const paths = [
  { id: 'p-beginner', title: '初学者主路径', visibility: 'core', description: '先学基础入门（M01），再学安全开发（M03），最后做结课作业。',
    steps: [
      { module: 'M01' }, { module: 'M03' }, { label: '结课作业', to: '/labs/lab-guestbook' },
    ] },
  { id: 'p-appsec', title: '应用安全路径', visibility: 'elective', description: '学完初学者主路径后，可以从 M02、M04–M11 和 M17 选着看。目前有目录和一篇网站安全入门说明。',
    steps: ['M02', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10', 'M11', 'M17'].map((m) => ({ module: m })) },
  { id: 'p-blue', title: '蓝队路径', visibility: 'core', description: '蓝队负责防守。这条路线讲怎么处理安全问题、看系统记录、发现异常，以及写报告说明问题从哪儿开始。目前有 16 个课时页，计划补齐其中 3 篇笔记。',
    steps: [{ module: 'M16' }] },
  { id: 'p-advanced', title: '进阶路径', visibility: 'advanced', description: '这条路线包括权限提升（拿到原来没有的操作权限）、免杀（躲过安全软件检测）、内网（组织内部的网络）和红队（模拟攻击来检查防护）。目前只有目录。',
    steps: ['M12', 'M13', 'M14', 'M15'].map((m) => ({ module: m })) },
];

function Step({ s }) {
  if (!s.module) return <li><Link to={s.to}>{s.label}</Link></li>;
  const m = modules.find((x) => x.id === s.module);
  const ls = lessons.filter((l) => l.module === s.module);
  return (
    <li>
      <Link to={m.path}>{m.id} {m.title}</Link>（第 {m.days} 天）<VisBadge v={m.visibility} />
      {ls.length > 0 ? (
        <details style={{ margin: '.3rem 0 .6rem' }}>
          <summary>展开 {ls.length} 个课时</summary>
          <ul>
            {ls.map((l) => (
              <li key={l.id}><Link to={l.path}>{l.title}</Link>{l.optional && '（选看）'} <StatusBadge s={l.contentStatus} /></li>
            ))}
          </ul>
        </details>
      ) : <small>（目前只有目录）</small>}
    </li>
  );
}

export default function Paths() {
  return (
    <Layout title="学习路径">
      <main className="container margin-vert--lg">
        <h1>学习路径</h1>
        <p>看完视频后，自己在课页上打勾。有自测的话，也要做到及格。本站靠你打勾来记进度。</p>
        {paths.map((p) => (
          <section key={p.id} className="xd-box">
            <h2 id={p.id} style={{ marginTop: 0 }}>{p.title} <VisBadge v={p.visibility} /></h2>
            <p>{p.description}</p>
            <ol>{p.steps.map((s, i) => <Step key={i} s={s} />)}</ol>
          </section>
        ))}
      </main>
    </Layout>
  );
}
