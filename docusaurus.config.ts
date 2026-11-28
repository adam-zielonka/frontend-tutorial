import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// One code theme for both colour modes: only the plain colours, as --ft-* variables from src/css/custom.css,
// which switch with the theme. Tokens get no inline style, so the class rules in custom.css colour them
// with the same roles as the editor.
const codeTheme = {plain: {color: 'var(--ft-code-plain)', backgroundColor: 'var(--ft-code-bg)'}, styles: []};

const config: Config = {
  title: "Frontend tutorial",
  url: "https://adam-zielonka.github.io/",
  baseUrl: "/frontend-tutorial",
  onBrokenLinks: "throw",
  onBrokenMarkdownLinks: "warn",
  favicon: "img/favicon.svg",

  organizationName: "adam-zielonka",
  projectName: "frontend-tutorial",

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  plugins: [require.resolve("./scripts/browser-test-assets.cjs")],

  presets: [
    [
      'classic',
      {
        docs: {
          path: "./docs",
          sidebarPath: require.resolve("./sidebars.ts"),
          numberPrefixParser: false,
          routeBasePath: "/",
          editUrl:
            "https://github.com/adam-zielonka/frontend-tutorial/blob/main/",
        },
        pages: false,
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    ["@easyops-cn/docusaurus-search-local", {
      indexBlog: false,
      docsRouteBasePath: "/",
    }]
  ],

  themeConfig: {
    navbar: {
      title: "Frontend tutorial",
      logo: {
        alt: "Frontend tutorial logo",
        src: "img/logo.svg",
      },
      items: [
        {
          href: "https://github.com/adam-zielonka/frontend-tutorial",
          label: "GitHub",
          position: "right",
        },
      ],
    },
    // announcementBar: {
    //   id: "workinprogress",
    //   content: "This tutorial is work in progress. Please be patient. Some mistakes may occur." +
    //     " Final result can be different than presented here.",
    //   backgroundColor: "var(--ft-accent-solid)",
    //   textColor: "var(--ft-on-solid)",
    //   isCloseable: false,
    // },
    prism: {
      theme: codeTheme,
      darkTheme: codeTheme,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
