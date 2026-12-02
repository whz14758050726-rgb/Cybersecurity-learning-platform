import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { VisBadge } from '../components';
import modules from '../data/modules.json';

const entries = [
  { title: '初学者主路径', to: '/paths', vis: 'core', desc: '基础入门（M01）→ 安全开发（M03）→ 结课作业。' },
  { title: '应用安全路径', to: '/paths', vis: 'elective', desc: '信息打点、Web、服务、APP、云、代码审计等选修模块（第一期仅目录）。' },
  { title: '蓝队路径', to: '/paths', vis: 'core', desc: '应急响应、日志分析、检测规则与溯源报告（第一期为骨架）。' },
];

export default function Home() {
  return (
    <Layout title="首页" description="网络安全初学者结构化自学站">
      <header className="xd-hero">
        <div className="xd-hero-inner">
          <h1>网络安全初学者自学站</h1>
          <p>把一套公开的网络安全视频课程，整理成有顺序、有进度的自学笔记。</p>
          <Link className="button button--primary button--lg" to="/paths">查看学习路径</Link>{' '}
          <Link className="button button--secondary button--lg" to="/modules/m01/m01-d01">从第 1 天开始</Link>
        </div>
      </header>
      <main className="container xd-home" style={{ paddingBottom: '4rem' }}>
        <h2>三条学习路径</h2>
        <div className="xd-grid">
          {entries.map((e) => (
            <div className="xd-card" key={e.title}>
              <h3><Link to={e.to}>{e.title}</Link></h3>
              <VisBadge v={e.vis} />
              <p>{e.desc}</p>
            </div>
          ))}
        </div>
        <h2>课程模块（{modules.length}）</h2>
        <div className="xd-mod-grid">
          {modules.map((m) => (
            <Link className="xd-mod" to={m.path} key={m.id}>
              <div className="xd-mod-id">{m.id}</div>
              <div className="xd-mod-title">{m.title}</div>
              <div className="xd-mod-meta"><span>课程日 {m.days}</span><VisBadge v={m.visibility} /></div>
            </Link>
          ))}
        </div>
        <h2>本期公告</h2>
        <div className="xd-box todo">
          <p style={{ marginBottom: 0 }}>
            <strong>第一版：</strong>M01 第 1 天已有笔记，其余 M01 / M03 课时仍是占位；视频分 P 号除第 1 天外待核对。
            「我的学习」目前使用本机 localStorage 保存进度，尚未接入登录。
          </p>
        </div>
        <p>
          <Link to="/modules">课程模块（18）</Link> · <Link to="/labs">实验</Link> · <Link to="/kb">知识库</Link> · <Link to="/me">我的学习</Link> · <Link to="/about">关于</Link>
        </p>
      </main>
    </Layout>
  );
}
