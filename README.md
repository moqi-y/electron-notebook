# electron-notebook

一个基于 Electron、Vue 和 TypeScript 构建的桌面应用程序

## 项目简介

electron-notebook 是一款简洁的桌面笔记/文档管理应用，采用现代化的技术栈开发，提供了良好的用户体验和流畅的操作界面。

## 技术栈

- **前端框架**: Vue 3 + TypeScript
- **桌面框架**: Electron
- **构建工具**: electron-vite
- **状态管理**: Pinia
- **路由**: Vue Router
- **代码规范**: ESLint + Prettier

## 项目结构

```
electron-notebook/
├── src/
│   ├── main/              # Electron 主进程
│   │   └── index.ts       # 主进程入口，创建窗口
│   ├── preload/          # 预加载脚本
│   │   └── index.ts       # 预加载配置
│   └── renderer/         # 渲染进程 (Vue 应用)
│       └── src/
│           ├── components/    # Vue 组件
│           │   ├── CreateDocumentCard.vue
│           │   ├── EnterCard.vue
│           │   └── MyTabs.vue
│           ├── layout/        # 布局组件
│           │   └── BaseNavbar.vue
│           ├── views/          # 页面视图
│           │   ├── Home.vue
│           │   ├── Books.vue
│           │   ├── BookDetail.vue
│           │   ├── Notes.vue
│           │   └── Stars.vue
│           ├── store/          # Pinia 状态管理
│           ├── router/         # Vue Router 配置
│           └── assets/         # 静态资源
├── build/                # 构建配置和资源
└── electron.vite.config.ts
```

## 功能特性

- 📚 **文档管理**: 创建和管理笔记/文档
- ⭐ **收藏功能**: 支持收藏重要内容
- 🏠 **首页展示**: 快速访问最近内容
- 📖 **书籍详情**: 详细的书籍/文档管理
- 📝 **笔记系统**: 便捷的笔记记录功能

## 开发环境配置

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 启动开发模式

```bash
npm run dev
```

### 构建安装包

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

## 推荐的 IDE 配置

- [VSCode](https://code.visualstudio.com/)
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) - 代码检查
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) - 代码格式化
- [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) - Vue 3 支持

## 配色方案

应用采用了柔和的蓝色系配色：
- `#a1e2ff`
- `#a1caff`
- `#a1b3ff`
- `#a6a1ff`
- `#bea1ff`

## 许可证

MIT License