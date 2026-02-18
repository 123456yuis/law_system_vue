# 法律案件管理系统

基于百度地图 API 的律师事务所服务网络优化系统

## 项目简介

本系统是一个基于 Vue 3 + Element Plus 的现代化法律案件管理系统，为律师事务所和法律服务机构提供全面的案件管理、客户管理、律师管理和数据分析解决方案。系统集成了百度地图 API，提供智能化的服务网络优化功能。

## 技术栈

### 核心框架
- **Vue 3.5.12** - 渐进式 JavaScript 框架
- **Vite 5.4.10** - 下一代前端构建工具
- **Vue Router 4.4.5** - Vue.js 官方路由管理器
- **Pinia 3.0.3** - Vue 状态管理库

### UI 组件
- **Element Plus 2.8.8** - 基于 Vue 3 的组件库
- **@element-plus/icons-vue 2.3.1** - Element Plus 图标库

### 数据可视化
- **ECharts 5.5.1** - 强大的数据可视化库
- **vue-echarts 7.0.3** - ECharts 的 Vue 封装

### 工具库
- **Axios 1.7.8** - HTTP 客户端
- **Sass 1.81.0** - CSS 预处理器
- **TypeScript 5.7.2** - JavaScript 类型系统

### 开发工具
- **unplugin-auto-import** - 自动导入 API
- **unplugin-vue-components** - 自动导入组件
- **vite-plugin-vue-devtools** - Vue 开发者工具

## 功能模块

### 公告管理
- 公告信息展示
- 图片轮播展示
- 公告详情查看

### 律师管理
- 律师列表管理
- 律师信息维护
- 律师招聘管理
- 律师案件管理
- 律师客户管理
- 律师论坛管理
- 个人资料管理
- 头像上传
- 密码修改

### 案件管理
- 案件列表查看
- 案件分类管理
- 案件状态跟踪
- 案件详情查看

### 客户管理
- 客户列表管理
- 客户预约管理
- 客户评价管理

### 论坛管理
- 法律论坛列表
- 论坛详情查看
- 法律知识分享

### 统计分析
- 案件数据统计
- 业务趋势分析
- 数据可视化展示

### 法律 AI 助手
- 智能法律咨询
- AI 对话功能
- 法律知识问答

### 系统功能
- 用户登录认证
- 个人信息管理
- 密码重置
- 头像更换

## 项目结构

```
law_system_v/
├── public/                 # 静态资源
├── src/
│   ├── api/               # API 接口
│   │   ├── ai.js         # AI 接口
│   │   ├── announcement.js # 公告接口
│   │   ├── case.js       # 案件接口
│   │   ├── client.js     # 客户接口
│   │   ├── employee.js   # 员工接口
│   │   ├── forum.js      # 论坛接口
│   │   └── lawyer.js     # 律师接口
│   ├── assets/           # 资源文件
│   ├── components/       # 公共组件
│   │   ├── Calendar.vue  # 日历组件
│   │   └── LegalChatDialog.vue # 法律 AI 对话框
│   ├── router/           # 路由配置
│   ├── stores/           # 状态管理
│   │   └── modules/     # 模块化 store
│   ├── utils/            # 工具函数
│   ├── views/            # 页面组件
│   │   ├── announcement/ # 公告页面
│   │   ├── cases/        # 案件页面
│   │   ├── client/       # 客户页面
│   │   ├── forum/        # 论坛页面
│   │   ├── lawer/        # 律师页面
│   │   ├── layout/       # 布局组件
│   │   ├── statistic/    # 统计页面
│   │   └── user/         # 用户页面
│   ├── App.vue          # 根组件
│   └── main.js          # 入口文件
├── sql/                 # 数据库脚本
├── server-api/          # API 文档
├── index.html           # HTML 模板
├── package.json         # 项目配置
└── vite.config.js       # Vite 配置
```

## 快速开始

### 环境要求

- Node.js >= 16.0.0
- pnpm >= 6.0.0 或 npm >= 7.0.0

### 安装依赖

```bash
# 使用 pnpm（推荐）
pnpm install

# 或使用 npm
npm install
```

### 开发模式

```bash
# 启动开发服务器
pnpm dev

# 或使用 npm
npm run dev
```

### 生产构建

```bash
# 构建生产版本
pnpm build

# 预览生产构建
pnpm preview
```

## 配置说明

### API 配置

API 接口地址配置在 `src/utils/request.js` 中，根据实际后端服务地址进行修改。

### 路由配置

路由配置位于 `src/router/index.js`，包含以下主要路由：

- `/login` - 登录页面
- `/first` - 公告信息
- `/lawer/list` - 律师团队
- `/case/list` - 案件信息
- `/case/category` - 案件分类
- `/forum` - 论坛
- `/lawer/recruit` - 招聘律师
- `/client/list` - 客户列表
- `/client/appointment` - 预约记录
- `/client/review` - 客户评价
- `/statistic` - 统计数据
- `/user/profile` - 基本资料
- `/user/avatar` - 更换头像
- `/user/password` - 重置密码

## 主要功能说明

### 法律 AI 助手
系统集成了智能法律咨询功能，用户可以通过法律 AI 助手进行法律问题咨询，获得专业的法律建议和解答。

### 案件管理
支持案件的完整生命周期管理，包括案件创建、审核、委托、完成等状态跟踪，提供高效的案件管理工具。

### 客户管理
完善的客户信息管理系统，支持客户信息维护、预约管理和客户评价功能，帮助律师事务所更好地服务客户。

### 律师管理
全面的律师管理功能，包括律师信息管理、招聘管理、案件分配和绩效统计，提高律师团队的管理效率。

### 数据统计
基于 ECharts 的数据可视化功能，提供案件统计、业务趋势分析等多维度数据展示，辅助管理决策。

## 数据库

数据库脚本位于 `sql/law_system.sql`，包含系统所需的数据表结构。

## 开发规范

### 代码风格
- 使用 ESLint 进行代码检查
- 遵循 Vue 3 组合式 API 规范
- 使用 TypeScript 类型定义

### 组件开发
- 组件命名采用 PascalCase
- 组件文件与组件名保持一致
- 合理使用组件拆分和复用

### API 调用
- 统一使用 axios 进行 HTTP 请求
- API 接口按模块划分
- 统一的错误处理机制

## 浏览器支持

- Chrome >= 87
- Firefox >= 78
- Safari >= 14
- Edge >= 88

## 许可证

本项目采用 MIT 许可证。

## 联系方式

如有问题或建议，欢迎提交 Issue 或 Pull Request。

---

**基于百度地图 API 的律师事务所服务网络优化系统 ©2024**
