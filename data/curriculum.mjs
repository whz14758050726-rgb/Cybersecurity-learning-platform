// 课程数据单一来源：严格按 plan2-implementation.md 第 1.2 / 3.2 / 3.3 节整理。
// 修改后可运行 `npm run gen:content`（默认不覆盖已有文件，加 --force 才覆盖）。

export const VIDEO_BASE = 'https://www.bilibili.com/video/BV123yAYMEwb/';
export const VIDEO_TITLE =
  '【小迪安全】全栈网络安全 | 渗透测试 | 高级红蓝对抗 V2024最新版（完）';
// 文档要求：分 P 号建页时逐条核对，不要照抄推算值。所以统一占位 ?p=__。
export const VIDEO_URL_PLACEHOLDER = `${VIDEO_BASE}?p=__`;

// visibility: core | elective | advanced
export const modules = [
  { id: 'M01', title: '基础入门', days: [1, 11], visibility: 'core', path: '初学者主路径', phase1: '课时页已列齐',
    summary: '先看网站由哪些部分组成，再学电脑按什么规则通信、怎么看传输的数据（抓包），以及怎么用加密保护数据。后面的课会用到这些基础。' },
  { id: 'M02', title: '信息打点', days: [12, 21], visibility: 'elective', path: '应用安全', phase1: '只有模块介绍和目录',
    summary: '从防守的角度看企业有哪些入口能从外面访问。了解哪些设备和服务要留意，怎么认出它们，信息可能从哪儿漏出去，以及平时怎么盯着这些入口。目前只有目录。' },
  { id: 'M03', title: '安全开发', days: [22, 40], visibility: 'core', path: '初学者主路径', phase1: '课时页已列齐',
    summary: '通过 PHP、JS（JavaScript）和 JavaEE（用 Java 写企业应用的一套规范）写的小应用，看看网站怎么记住登录状态（会话）、接收文件、用模板生成页面、把程序里的数据转成能保存或传送的格式（序列化），以及检查谁能做什么。再看怎么把这些功能做得更安全。' },
  { id: 'M04', title: 'Web 攻防', days: [41, 77], visibility: 'elective', path: '应用安全', phase1: '有 1 篇网站安全入门说明和目录',
    summary: '看看网站常见的安全问题是怎么来的。目前有一篇入门说明和目录。', prerequisites: ['M01', 'M03'] },
  { id: 'M05', title: '服务攻防', days: [78, 84], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '看看常用的网络服务有哪些风险，以及怎么设置得更安全。目前只有目录。', prerequisites: ['M01'] },
  { id: 'M06', title: 'APP 攻防', days: [85, 90], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '看看手机应用（APP）怎么保护数据和功能，以及怎么让这些保护更可靠。目前只有目录。', prerequisites: ['M01'] },
  { id: 'M07', title: 'API 安全', days: [91, 91], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: 'API 是程序之间交换数据或调用功能的接口。这部分讲怎么确认是谁在调用、对方能做什么，以及哪些接口需要对外开放。目前只有目录。', prerequisites: ['M03'] },
  { id: 'M08', title: '系统安全', days: [92, 92], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '看看操作系统应当有哪些基本的安全设置，以及还能怎么加强保护。目前只有目录。', prerequisites: ['M01'] },
  { id: 'M09', title: '云安全', days: [93, 100], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '看看云上的资源谁能用、设置错了有什么风险，以及怎么查使用记录。目前只有目录。', prerequisites: ['M01'] },
  { id: 'M10', title: '漏洞发现', days: [101, 104], visibility: 'elective', path: '应用安全', phase1: '目录',
    summary: '介绍找安全漏洞的一般步骤，以及怎么确认问题确实存在。目前只有目录。', prerequisites: ['M04'] },
  { id: 'M11', title: '代码审计', days: [105, 130], visibility: 'elective', path: '应用安全（安全开发进阶）', phase1: '目录',
    summary: '学着读代码，找出里面可能有的安全问题。这是安全开发的下一步，第二期可能接在 M03 后面。', prerequisites: ['M03'] },
  { id: 'M12', title: '权限提升', days: [131, 143], visibility: 'advanced', path: '进阶', phase1: '目录',
    summary: '权限提升指拿到原来没有的操作权限。目前只有目录。', prerequisites: ['M08'] },
  { id: 'M13', title: '免杀对抗', days: [144, 167], visibility: 'advanced', path: '进阶', phase1: '目录',
    summary: '介绍免杀，也就是躲过安全软件检测的相关概念。目前只有目录。', prerequisites: ['M08'] },
  { id: 'M14', title: '内网域渗透', days: [168, 200], visibility: 'advanced', path: '进阶', phase1: '目录',
    summary: '介绍内网（组织内部用的网络）和域（集中管理电脑和账号的一种方式）。目前只有目录。', prerequisites: ['M12'] },
  { id: 'M15', title: '红队 APT', days: [201, 212], visibility: 'advanced', path: '进阶', phase1: '目录',
    summary: '红队会模拟攻击来检查防护，APT 指持续较长时间、有明确目标的攻击。这部分介绍两者的基本概念，目前只有目录。', prerequisites: ['M14'] },
  { id: 'M16', title: '蓝队技能', days: [213, 238], visibility: 'core', path: '蓝队路径', phase1: '已有课时页，计划补齐其中 3 篇笔记',
    summary: '蓝队负责防守。这部分讲发现安全问题后怎么处理、怎么看系统留下的记录（日志）、怎么定规则来发现异常，以及怎么写报告说明问题从哪儿开始。', prerequisites: ['M01'] },
  { id: 'M17', title: 'SRC 与技术分享', days: [239, 240], visibility: 'elective', path: '应用安全收尾', phase1: '目录和 SRC 规则入门说明',
    summary: '看看怎么报告漏洞、怎么看 SRC（安全应急响应中心）的平台规则，还有技术分享。对应第 239–240 天，另有附赠内容。', extraDays: '及附赠' },
  { id: 'M18', title: '学习路线资源', days: [241, 244], visibility: 'elective', path: '全部', phase1: '目录',
    summary: '最后 4 讲介绍接下来怎么学、有哪些资料可用。原目录没写是第几天，这里先记为第 241–244 天，等核对后再确认。', daysTodo: true },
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
  [236, 237, '溯源反制', 'stub'],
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
    note: '',
  });
});
m03.forEach(([d, t]) => {
  lessons.push({
    id: `m03-d${d}`, module: 'M03', title: m03Title(d, t), courseDay: d,
    videoDuration: fmtDur(d), visibility: 'core', level: d >= 32 ? 2 : 1,
    prerequisites: d === 22 ? [] : [`m03-d${d - 1}`],
    estimatedMinutes: est(d), contentStatus: 'draft', optional: false,
    note: '',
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
    note: kind === 'full' ? '这节课的笔记还没写，计划补成一篇完整笔记。' : '',
  });
});

// 自写：Web 安全概念导读（M04）
lessons.push({
  id: 'm04-intro', module: 'M04', title: 'Web 安全概念导读（自写）', courseDay: 41,
  videoDuration: '', visibility: 'elective', level: 1, prerequisites: ['m01-d10'],
  estimatedMinutes: 60, contentStatus: 'stub', optional: false, selfWritten: true,
  note: '这篇入门说明按 OWASP Top 10（网站常见安全风险清单）讲问题怎么发生、怎么防。想继续学，可以看 M04 对应的课。',
});

export const ethics = [
  { id: 'index', title: '法律常识', points: ['网络安全法、刑法、数据安全法、个人信息保护法（链到官方原文）', 'SRC 规则怎么读'] },
];

export const paths = [
  { id: 'p-beginner', title: '初学者主路径', visibility: 'core',
    description: '先学基础入门（M01），再学安全开发（M03），最后做结课作业。',
    items: ['m:M01', 'm:M03', 'lab:lab-guestbook'] },
  { id: 'p-appsec', title: '应用安全路径', visibility: 'elective',
    description: '学完初学者主路径后，可以从 M02、M04–M11 和 M17 选着看。目前有目录和一篇网站安全入门说明。',
    items: ['m:M02', 'm:M04', 'm:M05', 'm:M06', 'm:M07', 'm:M08', 'm:M09', 'm:M10', 'm:M11', 'm:M17'] },
  { id: 'p-blue', title: '蓝队路径', visibility: 'core',
    description: '蓝队负责防守。这条路线讲怎么处理安全问题、看系统记录、发现异常，以及写报告说明问题从哪儿开始。目前有 16 个课时页，计划补齐其中 3 篇笔记。',
    items: ['m:M16'] },
  { id: 'p-advanced', title: '进阶路径', visibility: 'advanced',
    description: '这条路线包括权限提升（拿到原来没有的操作权限）、免杀（躲过安全软件检测）、内网（组织内部的网络）和红队（模拟攻击来检查防护）。目前只有目录。',
    items: ['m:M12', 'm:M13', 'm:M14', 'm:M15'] },
];

export const dayRange = (m) =>
  m.days[0] === m.days[1] ? `${m.days[0]}` : `${m.days[0]}–${m.days[1]}`;
