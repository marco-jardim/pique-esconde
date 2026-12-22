import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['_site/', 'node_modules/', 'playwright-report/', 'test-results/', '.worktrees/'] },
  js.configs.recommended,
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['tools/sw.js'], languageOptions: { globals: { ...globals.serviceworker, __ARQUIVOS__: 'readonly' } } },
  { files: ['tools/**/*.mjs', 'test/**/*.mjs', '*.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
