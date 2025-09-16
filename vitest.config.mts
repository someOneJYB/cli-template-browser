import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true, // 这很重要，启用全局 Vitest API
    environment: 'jsdom', // 对于 DOM 测试是必需的
    include: ['**/*.test.ts', '**/*.spec.ts'],
    tsconfig: './tsconfig.test.json' 
  }
});
