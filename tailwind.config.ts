import type { Config } from 'tailwindcss';

// Theme Token 對應 src/styles/theme.css 的 CSS 變數；
// 每個行程可自帶一組 theme，應用時以 inline style 覆寫變數即可換風格。
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tb: {
          primary: 'var(--tb-primary)',
          'primary-deep': 'var(--tb-primary-deep)',
          ice: 'var(--tb-ice)',
          snow: 'var(--tb-snow)',
          dusk: 'var(--tb-dusk)',
          'dusk-deep': 'var(--tb-dusk-deep)',
          accent: 'var(--tb-accent)',
          ink: 'var(--tb-ink)',
          'ink-soft': 'var(--tb-ink-soft)',
          paper: 'var(--tb-paper)',
        },
      },
      borderRadius: {
        tb: '1.25rem',
        'tb-lg': '1.75rem',
      },
      boxShadow: {
        tb: '0 8px 24px -8px rgb(43 63 84 / 0.18)',
      },
      fontFamily: {
        tb: [
          '"Yuanti TC"',
          '"YouYuan"',
          '"M PLUS Rounded 1c"',
          '"Noto Sans TC"',
          '"Microsoft JhengHei"',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;