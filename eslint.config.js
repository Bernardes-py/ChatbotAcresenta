import tsParser from '@typescript-eslint/parser'
import tsPlugin from '@typescript-eslint/eslint-plugin'
import promise from 'eslint-plugin-promise'
import n from 'eslint-plugin-n'

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'reports/**']
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module'
      }
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      promise,
      n
    },
    rules: {
      ...(tsPlugin.configs.recommended?.rules ?? {}),
      ...(promise.configs.recommended?.rules ?? {}),
      ...(n.configs.recommended?.rules ?? {}),
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'off'
    }
  }
]
