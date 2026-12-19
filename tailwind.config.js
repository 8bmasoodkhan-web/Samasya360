export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#141A24',
        navy: '#1A2332',
        paper: '#F5F4EF',
        line: '#E4E0D8',
        brand: '#D94E28',
        'brand-dark': '#B83D1B',
        pine: '#0F6B5D',
        violet: '#0F6B5D',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 26, 36, 0.04), 0 1px 3px rgba(20, 26, 36, 0.03)',
        'card-hover': '0 4px 14px rgba(20, 26, 36, 0.07), 0 1px 3px rgba(20, 26, 36, 0.04)',
        drawer: '-12px 0 40px rgba(20, 26, 36, 0.14)',
      },
    },
  },
  plugins: [],
};
