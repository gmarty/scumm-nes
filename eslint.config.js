import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['dist/', '.parcel-cache/']),
  {
    files: ['**/*.js'],
    plugins: { js, 'react-hooks': reactHooks },
    extends: ['js/recommended'],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      'no-case-declarations': 'off',
      'no-constant-condition': ['error', { checkLoops: false }],
      'no-unused-vars': [
        'warn',
        { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true },
      ],
      'no-useless-assignment': 'off',
      'preserve-caught-error': 'off',
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/rules-of-hooks': 'error',
    },
  },
]);
