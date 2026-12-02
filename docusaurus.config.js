// @ts-check
import { themes as prismThemes } from 'prism-react-renderer';

const docsCommon = {
  sidebarPath: undefined,
  showLastUpdateTime: false,
};

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: '网络安全初学者自学站',
  tagline: '按路径整理的网络安全自学笔记',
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
    colorMode: { defaultMode: 'light', respectPrefersColorScheme: false },
    navbar: {
      title: '安全自学站',
      logo: { alt: 'logo', src: 'img/favicon.svg' },
      items: [
        { to: '/paths', label: '学习路径', position: 'left' },
        { to: '/modules', label: '课程模块', position: 'left', activeBasePath: '/modules' },
        { to: '/ethics', label: '法律常识', position: 'left', activeBasePath: '/ethics' },
        { to: '/labs', label: '实验', position: 'left', activeBasePath: '/labs' },
        { to: '/kb', label: '知识库', position: 'left', activeBasePath: '/kb' },
        { to: '/me', label: '我的学习', position: 'right' },
        { to: '/about', label: '关于', position: 'right' },
      ],
    },
    footer: {
      style: 'dark',
      copyright: '网络安全初学者自学站',
    },
    prism: { theme: prismThemes.github, darkTheme: prismThemes.dracula },
  },
};

export default config;
