import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import lessons from '../data/lessons.json';
import modules from '../data/modules.json';
import { useProgress } from '../components/storage';

export default function Me() {
  const { progress, ready, reset } = useProgress();
  const rows = modules.filter((m) => m.lessonCount > 0).map((m) => {
    const req = lessons.filter((l) => l.module === m.id && !l.optional);
    const done = req.filter((l) => progress[l.id]?.status === 'done').length;
    return { m, done, total: req.length, pct: req.length ? Math.round((done / req.length) * 100) : 0 };
  });
  return (
    <Layout title="我的学习">
      <main className="container margin-vert--lg">
        <h1>我的学习</h1>
        <div className="xd-box todo">
          <strong>进度存在哪里</strong> 现在进度只存在这台设备的浏览器里。清除浏览器的站点数据后，进度也会清掉。登录功能还没开。
          以后接上 Supabase（用来存学习记录的服务），这里会显示进度、测验成绩、交过的实验和笔记链接。
        </div>
        <h2>各模块的必学课进度</h2>
        <table>
          <thead><tr><th>模块</th><th>完成</th><th>进度</th></tr></thead>
          <tbody>
            {rows.map(({ m, done, total, pct }) => (
              <tr key={m.id}>
                <td><Link to={m.path}>{m.id} {m.title}</Link></td>
                <td>{ready ? `${done}/${total}` : '…'}</td>
                <td style={{ width: '40%' }}><div className="xd-progress-bar"><div style={{ width: `${pct}%` }} /></div></td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>测验成绩 / 实验提交 / 笔记</h2>
        <p>这里以后会显示这些记录。交实验时，只需填代码仓库和报告的链接。</p>
        <button className="button button--secondary" onClick={() => { if (window.confirm('清除本机保存的学习进度？')) reset(); }}>清除本机进度</button>
      </main>
    </Layout>
  );
}
