
### 项目架构专注于 node 端的 util 库构建;
Node.js Util 库架构设计文档 (ADR)
背景
我们需要构建一个专注于 Node.js 端的实用工具库，要求使用现代工具链确保代码质量、自动化文档生成和版本管理。
下面是 ADR 设计
```markdown
##### 技术栈选择

• TypeScript: 提供静态类型检查，增强代码可维护性

• tsup: 快速零配置的 TypeScript 打包工具

• ESLint + Commitlint: 代码规范和提交信息规范

• Vitest: 高性能单元测试框架

• TypeDoc: 自动生成 API 文档

• standard-version: 自动化版本管理和 CHANGELOG 生成

• Preinstall 钩子: 注入 Git 信息到版本管理流程

##### 工作流程

1. 开发流程:
   • 编写工具函数 (src/utils)

   • 添加单元测试 (tests/unit)

   • 提交代码 (遵循 Conventional Commits 规范)

2. 构建流程:
   npm run build # 生成 dist 目录
   

3. 测试流程:
   npm test # 运行所有测试
   

4. 文档生成:
   npm run docs:api # 生成 API 文档到 docs 目录
   

5. 发布流程:
   npm run release # 执行完整发布流程
   

##### 优势

1. 自动化版本管理:
   • 通过 standard-version 自动生成 CHANGELOG

   • 基于 Conventional Commits 自动确定版本号

2. Git 信息集成:
   • 在 preinstall 阶段注入 Git 仓库信息

   • 确保版本信息包含准确的代码来源

3. 现代化工具链:
   • Vitest 提供快速的测试体验

   • tsup 实现零配置 TypeScript 打包

   • TypeDoc 自动生成专业文档 + vitepress 支持预览

4. 强类型保障:
   • TypeScript 提供编译时类型检查

   • 类型定义文件随库一起发布

##### 注意事项

1. 所有提交信息必须遵循 Conventional Commits 规范
2. 发布前确保所有测试通过
3. 文档会在发布流程中自动更新
4. Git 信息注入仅在安装依赖时执行

此架构提供了完整的开发到发布工作流，特别适合 Node.js 工具库的开发需求。
```

```markdown
your-ts-lib/
├── src/
│   ├── index.ts              # 主入口文件，统一导出所有公共API
│   ├── core/                 # 核心实现、主要功能函数
│   │   ├── createStore.ts
│   │   ├── advancedAlgorithm.ts
│   │   └── index.ts          # 导出core下的所有内容
│   ├── hooks/                # （如果是基于React的库可选）自定义React Hooks
│   │   ├── useData.ts
│   │   └── index.ts
│   ├── types/                # 全局共享的类型定义文件
│   │   ├── index.ts
│   │   └── options.ts
│   ├── utils/                # 内部使用的工具函数
│   │   ├── helpers.ts
│   │   ├── validation.ts
│   │   └── index.ts
│   └── constants.ts          # 常量定义
├── tests/                    # 测试文件，保持和src目录结构一致
│   ├── core/
│   │   ├── createStore.test.ts
│   │   └── advancedAlgorithm.test.ts
│   └── utils/
│       └── helpers.test.ts
├── dist/                     # TSUP构建输出目录（通常被.gitignore忽略）
├── package.json
├── tsconfig.json
└── tsup.config.ts
```

### 建议文件架构可以如上或者按照心意编写在浏览器端的函数库
- 函数库文件架构推荐（目录结构： 这是架构最直观的体现）
  - 良好的体现： 按功能模块划分，每个模块有自己的组件、逻辑、样式和测试文件。
  - 功能分布
  - 分层架构
- 代码编写
  - 状态配置尽量使用面向对象编写
  - 一些简单的工具函数使用面向过程编写
  - 功能指责单一原则
  - 设计接口尽量保证依赖倒置
    - 尽量设计高层业务逻辑使用接口中的方法
    - 底层实现继承接口：例如一个接口中包含发送请求的 get post 方法，实现这个接口的底层有 fetch axios，但是 context 中注入方法后使用直接关注。get post 就好，不必引入某一个对应的 api；思想主要是实现一套相同规范，保证高层只关注接口方法，适配器部分由接口或者什么来决定
  - 推荐参考 axios 中 adapter 可以作为一个 class 抽象层；底层实现发送请求的 http node 端和 xhr 的浏览器端发送请求处理
- 系统设计



## 一个良好的文件目录设计(时刻牢记一个设计中包含的功能有且只有一个，尽量职责单一)
### 项目结构与架构

- 分层架构 vs 功能模块架构：
  - 分层架构 (Layered)： 按“技术角色”划分（如 components/, services/, hooks/）。适合中小型项目，结构简单。
  - 功能模块架构 (Feature-based)： 按“业务功能”划分（如 features/auth/, features/products/）。适合中大型项目，耦合度低，团队协作效率高。
如何选择： 没有银弹。通常可以从分层开始，当功能复杂到一定程度后，逐步重构为功能模块结构。
- features/ 目录：每个功能模块包含其所有的职责（组件、逻辑、服务），内聚性强，便于独立开发和维护。这是 SRP 在项目架构层面的体现。
- components/ 和 features/*/components/ 的分离：将通用展示组件与特有关系业务逻辑的组件分开，保证了通用组件的单一职责（只负责UI）和高复用性。
```markdown
src/
├── components/          # 通用的、无状态的展示组件
│   ├── UI/             # 基础UI组件（Button, Modal, Input）
│   └── shared/         # 可复用的业务展示组件（ProductCard）
├── features/           # 按功能特性划分的模块（每个模块一个文件夹）
│   ├── auth/           # 认证功能
│   │   ├── components/ # 特性专用组件（LoginForm, RegisterForm）
│   │   ├── hooks/      # useAuth, useUser
│   │   ├── services/   # authApi, tokenService
│   │   └── index.js    # 统一出口
│   ├── products/       # 商品功能
│   ├── cart/           # 购物车功能
│   └── orders/         # 订单功能
├── hooks/              # 全局通用的自定义hooks
├── services/           # 全局通用的API服务（httpClient）
├── utils/              # 纯工具函数
└── stores/             # 全局状态管理（如果使用）
```
1、时刻问自己： “这个模块/函数/组件的主要职责是什么？” 如果答案包含 “和”，就需要考虑拆分。

2、先拆分，后组合： 将大模块拆分成小模块，然后通过组合（Composition）的方式将它们重新组装起来。React 的 Hook 和组件组合是实践 SRP 的利器。

3、关注变化点： 不同的变化原因（如UI改版、API变更、业务规则调整）应该影响到不同的模块。

4、权衡： 不要过度拆分。如果两个职责总是同时变化，且本身高度相关，那么将它们放在一起也是合理的。SRP 的目标是降低复杂度，而不是盲目增加文件数量。
