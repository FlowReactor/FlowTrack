import antfu from '@antfu/eslint-config'

export default antfu({
  react: true,
  unocss: true,
  formatters: true,
  gitignore: false,
  ignores: [
    'src/components/ui/**',
    '**/.claude/**',
    '**/.git/**',
    '**/.vscode/**',
    '**/.windsurf/**',
    '**/dist/**',
    '**/dist-electron/**',
    '**/node_modules/**',
    '**/release/**',
  ],
}, {
  files: ['src/components/ui/**/*.{ts,tsx}'],
  rules: {
    'unocss/order': 'off',
    'unocss/order-attributify': 'off',
    'unocss/blocklist': 'off',
  },
})
