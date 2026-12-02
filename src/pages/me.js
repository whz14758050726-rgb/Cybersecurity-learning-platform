import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import lessons from '../data/lessons.json';
import modules from '../data/modules.json';
import { useEthics, useProgress } from '../components/storage';

export default function Me() {
  const { progress, ready, reset } = useProgress();
  const { unlocked, state, ready: er } = useEthics();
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
          <strong>占位页：</strong>尚未接入登录与数据库。目前进度只保存在这台设备的浏览器 localStorage 里（清除浏览器数据会丢失）。
          以后接入 Supabase 后，这里会显示进度、测验成绩、实验提交和笔记链接（见 <code>db/</code>）。
        </div>
        <h2>伦理单元</h2>
        <p>
          {er ? (unlocked ? '✅ 已通过伦理测验并签署授权声明：进阶折叠区已解锁。' : '🔒 未解锁。') : '…'}{' '}
          <Link to="/ethics/q-ethics">去完成</Link>
          {er && state.consentSignedAt && <small>（声明时间：{state.consentSignedAt}）</small>}
        </p>
        <h2>模块进度（必修课时完成比例）</h2>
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
        <p>TODO：接入后展示。实验提交只存仓库 / 报告链接，不存附件；不收集真实姓名、学号。</p>
        <button className="button button--secondary" onClick={() => { if (window.confirm('清除本机保存的学习进度？')) reset(); }}>清除本机进度</button>
      </main>
    </Layout>
  );
}
