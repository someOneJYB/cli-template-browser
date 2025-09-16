import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { defineConfig } from 'eslint/config';
import vitestPlugin from 'eslint-plugin-vitest';
import importPlugin from 'eslint-plugin-import';
import prettierConfig from 'eslint-config-prettier';

export default defineConfig([
  // 基础 JavaScript 配置 (浏览器环境)
  {
    files: ['**/*.{js,mjs,cjs}'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: {
      globals: {
        ...globals.browser, // 只包含浏览器全局变量
      },
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      }
    },
    rules: {
      // 浏览器专用规则
      'no-restricted-globals': [
        'error',
        {
          name: 'event',
          message: 'Use local parameter instead of global event'
        }
      ]
    }
  },

  // TypeScript 配置 (浏览器环境)
  ...tseslint.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    files: ['**/*.{ts,mts,cts}'],
    languageOptions: {
      globals: {
        ...globals.browser, // 只包含浏览器全局变量
      },
      parserOptions: {
        project: true,
        tsconfigRootDir: import.meta.dirname,
        ecmaFeatures: {
          jsx: true // 支持 JSX
        }
      }
    },
    plugins: {
      import: importPlugin,
      vitest: vitestPlugin
    },
    settings: {
      'import/resolver': {
        typescript: {
          project: './tsconfig.json'
        }
      }
    },
    rules: {
      // 浏览器专用 TypeScript 规则
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_'
        }
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/prefer-readonly': 'warn',
      '@typescript-eslint/no-non-null-assertion': 'warn',
      '@typescript-eslint/no-require-imports': 'error', // 禁止 require() 导入
      '@typescript-eslint/no-var-requires': 'error', // 禁止 require() 变量声明
      
      // 浏览器专用 DOM 规则
      '@typescript-eslint/no-unnecessary-type-assertion': 'off', // DOM 操作常需要类型断言
      '@typescript-eslint/no-unsafe-argument': 'off', // DOM 事件处理常需要此规则关闭
      
      // 导入规则 (浏览器优化)
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          alphabetize: { order: 'asc', caseInsensitive: true },
          'newlines-between': 'always',
          pathGroups: [
            {
              pattern: '@/**',
              group: 'internal',
              position: 'before'
            }
          ]
        }
      ],
      'import/no-unresolved': 'error',
      'import/newline-after-import': 'error',
      'import/no-default-export': 'error',
      'import/no-nodejs-modules': 'error', // 禁止 Node.js 专用模块
      
      // 浏览器专用规则
      'no-restricted-globals': [
        'error',
        {
          name: 'event',
          message: 'Use local parameter instead of global event'
        },
        {
          name: 'name',
          message: 'Avoid using global name due to window.name behavior'
        }
      ],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      curly: 'error',
      eqeqeq: ['error', 'smart'],
      semi: ['error', 'always'],
      quotes: ['error', 'single', { avoidEscape: true }],
      'no-alert': 'error', // 禁止 alert/confirm/prompt
      'no-restricted-properties': [
        'error',
        {
          object: 'document',
          property: 'write',
          message: 'Use DOM manipulation methods instead of document.write()'
        }
      ]
    }
  },

  // Vitest 测试文件配置 (浏览器环境)
  {
    files: ['test/**/*.test.{ts,js}', 'test/**/*.spec.{ts,js}'],
    languageOptions: {
      globals: {
        ...globals.browser, // 浏览器全局变量
        ...vitestPlugin.environments.env.globals // Vitest 全局变量
      }
    },
    rules: {
      'vitest/consistent-test-it': ['error', { fn: 'it' }],
      'vitest/no-identical-title': 'error',
      'vitest/no-focused-tests': 'error',
      'vitest/no-disabled-tests': 'warn',
      'vitest/prefer-to-be': 'error',
      'vitest/prefer-to-contain': 'error',
      'vitest/prefer-lowercase-title': ['error', { ignore: ['describe'] }],
      
      // 在测试文件中放宽类型检查
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/require-await': 'off',
      'import/no-default-export': 'off',
      
      // 测试专用规则
      'no-console': 'off', // 允许测试中的 console
      'max-nested-callbacks': ['warn', 5] // 允许测试中的嵌套回调
    }
  },

  // 配置文件特殊规则 (Node.js 环境)
  {
    files: ['*.config.{ts,js}', 'vite.config.ts', 'vitest.config.ts', 'tsup.config.ts'],
    languageOptions: {
      globals: {
        ...globals.node // Node.js 全局变量
      }
    },
    rules: {
      '@typescript-eslint/no-var-requires': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      'import/no-default-export': 'off',
      'no-console': 'off',
      'import/no-nodejs-modules': 'off' // 允许在配置中使用 Node.js 模块
    }
  },

  // 忽略文件配置
  {
    ignores: [
      '*.sh',
      'node_modules',
      '*.md',
      '*.woff',
      '*.ttf',
      '.vscode',
      '.idea',
      'dist',
      'public',
      'docs',
      '.husky',
      '.local',
      'bin',
      'src/mock/*',
      'coverage',
      '*.d.ts',
      '*.log',
      '*.min.*',
      'package-lock.json',
      'yarn.lock',
      'pnpm-lock.yaml',
      '.eslintcache',
      '.vitest',
      'examples/**',
      'test/integration/**',
      'test/__mocks__/**'
    ]
  },

  // Prettier 配置（必须放在最后）
  prettierConfig
]);