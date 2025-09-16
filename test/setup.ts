import { vi } from 'vitest';
import '@testing-library/jest-dom';

declare global {
  namespace NodeJS {
    interface Global {
      mockConsole: {
        log?: (...args: any[]) => any;
        error?: (...args: any[]) => any;
        warn?: (...args: any[]) => any;
      };
      resetMocks: () => void;
    }
  }
}
// 全局模拟对象
(global as any).mockConsole = {
  log: vi.fn(),
  error: vi.fn(),
  warn: vi.fn(),
};

// 全局测试辅助函数
(global as any).resetMocks = () => {
  vi.clearAllMocks();
};

// 设置环境变量
process.env.NODE_ENV = 'test';

// 模拟浏览器API
if (typeof window !== 'undefined') {
  // 模拟 matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
  
  // 模拟 localStorage
  const localStorageMock = (() => {
    let store: Record<string, string> = {};
    return {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => {
        store[key] = value.toString();
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      clear: () => {
        store = {};
      }
    };
  })();
  
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
  });
  
  // 模拟 sessionStorage
  Object.defineProperty(window, 'sessionStorage', {
    value: localStorageMock
  });
}

// 全局错误处理
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});