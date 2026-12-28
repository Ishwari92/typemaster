import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['**/dist/', '**/.static/', '**/node_modules/'] },
  js.configs.recommended,
  {
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
  {
    files: ['apps/web/src/**/*.{js,jsx}'],
    languageOptions: { globals: globals.browser },
    ...reactHooks.configs.flat.recommended,
  },
  {
    files: ['apps/web/pwa/sw.js'],
    languageOptions: { globals: { ...globals.serviceworker, __FILES__: 'readonly' } },
  },
  {
    files: ['**/tests/**/*.js', '**/*.config.js', 'apps/web/scripts/*.js', 'apps/web/pwa/build.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // The engine runs in browsers and on servers, so it gets no environment
    // globals (no-undef catches window, fetch and so on) and no packages.
    files: ['packages/engine/src/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ regex: '^[^.]', message: 'The engine must stay dependency-free.' }] }],
    },
  },
];
