import { resolve } from 'path';
import { defineConfig } from 'tsup';

// Node.js 内置模块列表（根据实际使用情况调整）
const nodeBuiltins = [
  'fs',
  'path',
  'os',
  'http',
  'https',
  'stream',
  'crypto',
  'child_process',
  'zlib',
  'net',
  'dns',
  'events',
  'util',
  'url',
  'querystring',
  'buffer',
  'assert',
  'constants',
  'timers',
  'tty',
  'vm',
  'worker_threads',
  'perf_hooks',
  'readline',
  'module',
  'cluster'
];

export default defineConfig({
  entry: ['src/index.ts'], // 主入口文件
  format: ['esm', 'cjs'], // 同时输出 ESM 和 CommonJS 格式
  dts: true, // 生成类型声明文件
  sourcemap: true, // 生成 sourcemap
  clean: true, // 清除输出目录
  minify: true, // 压缩代码
  splitting: true, // 代码分割
  treeshake: true, // 摇树优化
  outDir: 'dist', // 输出目录
  tsconfig: 'tsconfig.json', // 指定 tsconfig 文件
  
  // 设置目标环境为 Node.js
  target: 'node18', // 根据您的 Node.js 版本调整
  
  // 外部化 Node.js 内置模块和外部依赖
  external: [...nodeBuiltins, /^node:/],
  
  // ESBuild 配置
  esbuildOptions: (options) => {
    // 保留 Node.js 全局变量
    options.define = {
      ...options.define,
      __dirname: '__dirname',
      __filename: '__filename',
    };
    
    // 保留 process 全局变量
    options.define['process.env.NODE_ENV'] = '"production"';
    
    // 不删除 console（Node.js 环境通常需要日志）
    // options.drop = ['console'];
    
    // 根据实际需要添加外部依赖
    options.external = [...(options.external || []), ...nodeBuiltins];
  },
  
  // 别名配置
  alias: {
    '@': resolve(__dirname, 'src'),
    '@test': resolve(__dirname, 'test')
  },
  
  // 文件加载器
  loader: {
    '.json': 'json',
    '.svg': 'dataurl',
    '.node': 'copy' // 处理原生 Node.js 模块
  },
  
  // 替换环境变量
  define: {
    'process.env.NODE_ENV': '"production"'
  },
  
  // 生成的文件名格式
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.mjs'
    };
  },
  
  // 在成功构建后运行测试（可选）
  // onSuccess: 'npm run test:ci',
  
  // 平台特定配置
  platform: 'node',
});