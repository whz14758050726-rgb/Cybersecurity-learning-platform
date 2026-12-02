// 课程数据单一来源：严格按 plan2-implementation.md 第 1.2 / 3.2 / 3.3 节整理。
// 修改后可运行 `npm run gen:content`（默认不覆盖已有文件，加 --force 才覆盖）。

export const VIDEO_BASE = 'https://www.bilibili.com/video/BV123yAYMEwb/';
export const VIDEO_TITLE =
  '【小迪安全】全栈网络安全 | 渗透测试 | 高级红蓝对抗 V2024最新版（完）';
// 文档要求：分 P 号建页时逐条核对，不要照抄推算值。所以统一占位 ?p=__。
export const VIDEO_URL_PLACEHOLDER = `${VIDEO_BASE}?p=__`;

// visibility: core | elective | advanced
export const modules = [
  { id: 'M01', title: '基础入门', days: [1, 11], visibility: 'core', path: '初学者主路径', phase1: '全部课时页',
    summary: '从 Web 应用架构、网络协议、抓包与加密基础讲起，建立后续所有模块共用的概念地图。' },
  { id: 'M02', title: '信息打点', days: [12, 21], visibility: 'elective', path: '应用安全', phase1: '只放模块页和目录',
    summary: '从防守视角理解企业对外暴露面：资产、指纹、泄漏渠道与监控。第一期仅提供目录。' },
  { id: 'M03', title: '安全开发', days: [22, 40], visibility: 'core', path: '初学者主路径', phase1: '全部课时页',
    summary: '通过 PHP、JS、JavaEE 三条线的小应用，理解常见机制（会话、上传、模板、序列化、鉴权）及其安全设计与加固。' },
  { id: 'M04', title: 'Web 攻防', days: [41, 77], visibility: 'elective', path: '应用安全', phase1: '1 篇自写「Web 安全概念导读」+ 目录',
    summary: '按漏洞类别理解成因与防御。本站只写概念、原理与防御，不写利用步骤。', prerequisites: ['M01', 'M03'] },
  { id: 'M05', title: '服务攻防', days: [78, 84], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '常见服务组件的安全配置与风险认识。第一期仅提供目录。', prerequisites: ['M01'] },
  { id: 'M06', title: 'APP 攻防', days: [85, 90], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '移动应用的安全模型与加固思路。第一期仅提供目录。', prerequisites: ['M01'] },
  { id: 'M07', title: 'API 安全', days: [91, 91], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: 'API 的鉴权、授权与暴露面管理。第一期仅提供目录。', prerequisites: ['M03'] },
  { id: 'M08', title: '系统安全', days: [92, 92], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '操作系统层面的基线与加固概览。第一期仅提供目录。', prerequisites: ['M01'] },
  { id: 'M09', title: '云安全', days: [93, 100], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '云上资源的访问控制、配置风险与审计。第一期仅提供目录。', prerequisites: ['M01'] },
  { id: 'M10', title: '漏洞发现', days: [101, 104], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '在授权范围内发现与验证漏洞的方法论与流程。第一期仅提供目录。', prerequisites: ['M04'] },
  { id: 'M11', title: '代码审计', days: [105, 130], visibility: 'elective', path: '应用安全（安全开发进阶）', phase1: '目录',
    summary: '读代码找安全缺陷的思路，是安全开发的进阶。第二期候选接在 M03 之后。', prerequisites: ['M03'] },
  { id: 'M12', title: '权限提升', days: [131, 143], visibility: 'advanced', path: '进阶', phase1: '折叠目录',
    summary: '进阶对抗类模块，仅放概念摘要与防御检测要点；需先通过伦理单元并勾选授权声明。', prerequisites: ['M08'] },
  { id: 'M13', title: '免杀对抗', days: [144, 167], visibility: 'advanced', path: '进阶', phase1: '折叠目录',
    summary: '进阶对抗类模块，仅放概念摘要与防御检测要点；需先通过伦理单元并勾选授权声明。', prerequisites: ['M08'] },
  { id: 'M14', title: '内网域渗透', days: [168, 200], visibility: 'advanced', path: '进阶', phase1: '折叠目录',
    summary: '进阶对抗类模块，仅放概念摘要与防御检测要点；需先通过伦理单元并勾选授权声明。', prerequisites: ['M12'] },
  { id: 'M15', title: '红队 APT', days: [201, 212], visibility: 'advanced', path: '进阶', phase1: '折叠目录',
    summary: '进阶对抗类模块，仅放概念摘要与防御检测要点；需先通过伦理单元并勾选授权声明。', prerequisites: ['M14'] },
  { id: 'M16', title: '蓝队技能', days: [213, 238], visibility: 'core', path: '蓝队路径', phase1: '模块页 + 课时骨架 + 3 篇完整课时',
    summary: '应急响应、日志分析、检测规则与溯源报告：把攻击知识转化为检测与处置能力。', prerequisites: ['M01'] },
  { id: 'M17', title: 'SRC 与技术分享', days: [239, 240], visibility: 'elective', path: '应用安全收尾', phase1: '目录 + 正规 SRC 规则导读',
    summary: '漏洞披露与 SRC 平台规则的正确读法，以及技术分享。（含附赠内容，课程日 239–240 及附赠）', extraDays: '及附赠' },
  { id: 'M18', title: '学习路线资源', days: [241, 244], visibility: 'elective', path: '全部', phase1: '目录',
    summary: '目录末尾 4 讲的学习路线与资源。课程日编号文档未给出，暂以 241–244 占位（TODO：核对）。', daysTodo: true },
];

const dur = (await import('node:fs')).readFileSync(new URL('./durations.json', import.meta.url), 'utf8');
const durations = JSON.parse(dur);
const fmtDur = (d) => (durations[d] ? durations[d].replace(/^0/, '') : '');
const est = (d) => {
  const s = durations[d];
  if (!s) return 120;
  const [h, m, sec] = s.split(':').map(Number);
  const mins = h * 60 + m + sec / 60;
  return Math.round((mins + 40) / 10) * 10;
};

const m01 = [
  [1, 'Web 应用架构、站库分离、路由、DNS 解析'],
  [2, '前后端分离、Docker 容器站、集成环境建站'],
  [3, 'OSS 存储、负载均衡、CDN、反向代理、WAF'],
  [4, 'APP / 小程序 / H5 / Flutter 架构'],
  [5, '正反向连接与防火墙出入站（选看，概念级）'],
  [6, '抓包与 HTTPS 协议'],
  [7, '全局协议抓包、网卡模式'],
  [8, '传输加密、数据格式、密文存储、代码混淆'],
  [9, '散列、对称与非对称加密（AES / DES / RSA / SHA）'],
  [10, 'HTTP 数据包、请求方法、请求头、状态码'],
  [11, '用 AI 辅助学习安全'],
];
const m03 = [
  [22, 'PHP 留言板、超全局变量、数据库操作'],
  [23, '后台模块、Session / Cookie / Token、身份验证'],
  [24, '文件上传模块、类型过滤、访问控制'],
  [25, '文件管理（包含、读写、删除、下载、遍历）的安全设计'],
  [26, '模板引用、Smarty、MVC'],
  [27, 'ThinkPHP 框架、路由、内置过滤'],
  [28, '原生 JS、jQuery、Ajax、前后端校验'],
  [29, 'DOM、加密编码库、断点调试'],
  [30, 'Node.js、Express、原型链概念'],
  [31, 'Webpack、第三方库'],
  [32, 'Servlet、JDBC、MyBatis'],
  [33, 'SQL 预编译、Filter、Listener、访问控制'],
  [34, 'Java 反射机制'],
  [35, 'Java 原生序列化与反序列化原理'],
  [36, '第三方组件（Log4j、FastJson）与依赖风险'],
  [37, 'JNDI、RMI、LDAP 的工作原理'],
  [38, 'Spring Boot、MyBatis、Thymeleaf'],
  [39, 'Actuator 监控与 Swagger 暴露面'],
  [40, 'JWT 鉴权、JAR / WAR 部署'],
];
const m16 = [
  [213, 213, '应急响应入门：Web 入侵排查思路、日志分析', 'full'],
  [214, 215, '权限维持排查、Windows / Linux 基线检查', 'stub'],
  [216, 217, '勒索事件处置流程', 'stub'],
  [218, 219, '内网事件排查、系统日志', 'stub'],
  [220, 221, '内存马检测思路', 'stub'],
  [222, 223, 'Rootkit 与隐藏进程排查', 'stub'],
  [224, 225, 'ELK 日志采集分析、YARA 规则', 'full'],
  [226, 227, 'HIDS（Elkeid、Wazuh）、ATT&CK 映射', 'stub'],
  [228, 229, 'WebShell 流量特征研判', 'stub'],
  [230, 230, '隧道工具流量特征', 'stub'],
  [231, 231, 'Suricata 检测规则', 'stub'],
  [232, 233, '用 Python 做情报查询与推送', 'stub'],
  [234, 234, 'Sigma 规则、SIEM / SOC', 'stub'],
  [235, 235, '溯源分析思路', 'stub'],
  [236, 237, '溯源反制（进阶，折叠）', 'stub'],
  [238, 238, '报告书写、值守日报、简历模板', 'full'],
];

const m03Title = (d, t) => {
  if (d === 23) return 'PHP 应用：会话、Cookie、Token 与身份验证'; // 文档模板示例标题
  if (d <= 27) return `PHP 应用：${t}`;
  if (d <= 31) return `JS 应用：${t}`;
  return `JavaEE 应用：${t}`;
};

export const lessons = [];

m01.forEach(([d, t]) => {
  lessons.push({
    id: `m01-d${String(d).padStart(2, '0')}`, module: 'M01', title: t, courseDay: d,
    videoDuration: fmtDur(d), visibility: 'core', level: 1,
    prerequisites: d === 1 ? [] : [`m01-d${String(d - 1).padStart(2, '0')}`],
    estimatedMinutes: est(d), contentStatus: 'draft', optional: d === 5,
    note: d === 5 ? '选看，建议学完伦理单元后再看。本站课时页只讲网络连接方向与防火墙出入站的概念。' : '',
  });
});
m03.forEach(([d, t]) => {
  lessons.push({
    id: `m03-d${d}`, module: 'M03', title: m03Title(d, t), courseDay: d,
    videoDuration: fmtDur(d), visibility: 'core', level: d >= 32 ? 2 : 1,
    prerequisites: d === 22 ? [] : [`m03-d${d - 1}`],
    estimatedMinutes: est(d), contentStatus: 'draft', optional: false,
    note: d >= 34 && d <= 37 ? '本讲只写 Java 机制与组件风险的原理、成因和加固方法（升级组件、禁用不需要的功能、输入校验）。' : '',
    quizId: `q-m03-d${d}`, labId: d === 22 || d === 23 || d === 24 ? 'lab-guestbook' : '',
  });
});
m16.forEach(([a, b, t, kind], i) => {
  const adv = a === 236;
  lessons.push({
    id: `m16-d${a}`, module: 'M16', title: t, courseDay: a === b ? a : [a, b],
    videoDuration: '', visibility: adv ? 'advanced' : 'core', level: adv ? 3 : 2,
    prerequisites: i === 0 ? [] : [`m16-d${m16[i - 1][0]}`],
    estimatedMinutes: 120, contentStatus: 'stub', optional: adv,
    sample: kind === 'full', // 第二期要写成完整样板
    note: kind === 'full' ? '第一期计划写成完整样板课时（此处仍为骨架，TODO）。' : '',
  });
});

// 自写：Web 安全概念导读（M04）
lessons.push({
  id: 'm04-intro', module: 'M04', title: 'Web 安全概念导读（自写）', courseDay: 41,
  videoDuration: '', visibility: 'elective', level: 1, prerequisites: ['m01-d10'],
  estimatedMinutes: 60, contentStatus: 'stub', optional: false, selfWritten: true,
  note: '自写导读：按 OWASP Top 10 讲每类问题的成因和防御，并指向 M04 对应课程日作为选修延伸。',
});

export const ethics = [
  { id: 'e00', title: '入站须知', points: ['本站目的', '视频版权说明', '练习边界'] },
  { id: 'e01', title: '法律与授权', points: ['网络安全法与刑法相关条款（链到官方原文）', '什么算授权', '书面授权的样子'] },
  { id: 'e02', title: '靶场与实验边界', points: ['只在本机、实验室或明确授权的平台练习', '禁止对学校、公司或他人系统「试一下」'] },
  { id: 'e03', title: '负责任披露与 SRC 规则', points: ['发现问题怎么报', '各家 SRC 的测试范围规则怎么读'] },
];

export const paths = [
  { id: 'p-beginner', title: '初学者主路径', visibility: 'core',
    description: '伦理单元 → 基础入门 → 安全开发 → 结课作业（lab-guestbook）。',
    items: ['e:e00', 'e:e01', 'e:e02', 'e:e03', 'm:M01', 'm:M03', 'lab:lab-guestbook'] },
  { id: 'p-appsec', title: '应用安全路径', visibility: 'elective',
    description: '在主路径之后，选修 M02、M04–M11 与 M17。第一期只有目录和 1 篇 Web 概念导读。',
    items: ['m:M02', 'm:M04', 'm:M05', 'm:M06', 'm:M07', 'm:M08', 'm:M09', 'm:M10', 'm:M11', 'm:M17'] },
  { id: 'p-blue', title: '蓝队路径', visibility: 'core',
    description: '应急响应、日志分析、检测规则与溯源报告。第一期 16 个课时骨架（含 3 篇计划写成完整样板）。',
    items: ['m:M16'] },
  { id: 'p-advanced', title: '进阶路径（折叠）', visibility: 'advanced',
    description: '进阶对抗类模块，需先通过伦理单元并勾选授权声明才显示课时列表。只放概念摘要与防御检测要点。',
    items: ['m:M12', 'm:M13', 'm:M14', 'm:M15'] },
];

export const dayRange = (m) =>
  m.days[0] === m.days[1] ? `${m.days[0]}` : `${m.days[0]}–${m.days[1]}`;
