import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { VisBadge } from '../components';
import modules from '../data/modules.json';

const entries = [
  { title: '初学者主路径', to: '/paths', vis: 'core', desc: '先学基础入门（M01），再学安全开发（M03），最后做结课作业。' },
  { title: '应用安全路径', to: '/paths', vis: 'elective', desc: '学完基础后可以挑着看。比如企业有哪些对外入口，网站、手机应用和云服务怎么保护，怎么从代码里找问题。先从目录选课。' },
  { title: '蓝队路径', to: '/paths', vis: 'core', desc: '蓝队负责防守。这里讲怎么处理安全问题、查系统记录、发现异常，以及写报告说明问题从哪儿开始。目前只有目录和占位页，笔记还没写。' },
];

export default function Home() {
  return (
    <Layout title="首页" description="从零开始学网络安全">
      <header className="xd-hero">
        <div className="xd-hero-inner">
          <h1>网络安全，从零开始</h1>
          <p>我们把一套公开的网络安全视频按顺序排好了。你可以跟着看，学完一课就打个勾。</p>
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
              <div className="xd-mod-meta"><span>第 {m.days} 天</span><VisBadge v={m.visibility} /></div>
            </Link>
          ))}
        </div>
        <h2>现在可以学到哪儿</h2>
        <div className="xd-box todo">
          <p style={{ marginBottom: 0 }}>
            <strong>第一版：</strong>M01 第 1 天已经有笔记。M01 和 M03 的其他课时还没写笔记。除了第 1 天，其他课时在 B 站合集里对应哪一集还要核对。
            「我的学习」现在把进度存在你正在用的浏览器里，登录功能还没开。
          </p>
        </div>
        <p>
          <Link to="/modules">课程模块（18）</Link> · <Link to="/labs">实验</Link> · <Link to="/kb">知识库</Link> · <Link to="/me">我的学习</Link> · <Link to="/about">关于</Link>
        </p>
      </main>
    </Layout>
  );
}
