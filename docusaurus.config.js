// @ts-check
import { themes as prismThemes } from 'prism-react-renderer';

const docsCommon = {
  sidebarPath: undefined,
  showLastUpdateTime: false,
};

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: '网络安全初学者自学站',
  tagline: '先学伦理与授权，再按路径自学；只讲概念、原理与防御',
  favicon: 'img/favicon.svg',
  url: 'https://whz14758050726-rgb.github.io',
  baseUrl: '/Cybersecurity-learning-platform/',
  organizationName: 'whz14758050726-rgb',
  projectName: 'Cybersecurity-learning-platform',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  i18n: { defaultLocale: 'zh-Hans', locales: ['zh-Hans'] },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: false, // 用下面 4 个 docs 实例分别挂到 /modules /ethics /labs /kb
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      }),
    ],
  ],

  plugins: [
    ['@docusaurus/plugin-content-docs', { ...docsCommon, id: 'modules', path: 'docs-modules', routeBasePath: 'modules', sidebarPath: './sidebars/modules.js' }],
    ['@docusaurus/plugin-content-docs', { ...docsCommon, id: 'ethics', path: 'docs-ethics', routeBasePath: 'ethics', sidebarPath: './sidebars/ethics.js' }],
    ['@docusaurus/plugin-content-docs', { ...docsCommon, id: 'labs', path: 'docs-labs', routeBasePath: 'labs', sidebarPath: './sidebars/labs.js' }],
    ['@docusaurus/plugin-content-docs', { ...docsCommon, id: 'kb', path: 'docs-kb', routeBasePath: 'kb', sidebarPath: './sidebars/kb.js' }],
  ],

  themeConfig: {
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: '安全自学站',
      logo: { alt: 'logo', src: 'img/favicon.svg' },
      items: [
        { to: '/paths', label: '学习路径', position: 'left' },
        { to: '/modules', label: '课程模块', position: 'left', activeBasePath: '/modules' },
        { to: '/ethics', label: '伦理与授权', position: 'left', activeBasePath: '/ethics' },
        { to: '/labs', label: '实验', position: 'left', activeBasePath: '/labs' },
        { to: '/kb', label: '知识库', position: 'left', activeBasePath: '/kb' },
        { to: '/me', label: '我的学习', position: 'right' },
        { to: '/about', label: '关于', position: 'right' },
      ],
    },
    footer: {
      style: 'dark',
      copyright:
        '本站为非官方学习笔记站点：视频仅外链 B 站正版，不下载、不转存、不搬运讲义和评论区资料。练习只在自建或明确授权的环境中进行。',
    },
    prism: { theme: prismThemes.github, darkTheme: prismThemes.dracula },
  },
};

export default config;
