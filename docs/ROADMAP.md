# 🛣 改进路线图

> 本文档列出本项目可演进的改进点，按 **价值 / 优先级 / 实施难度** 排序。
> 每条都包含：背景、价值、参考实现、验收标准——可以直接照着做。

---

## 📑 索引

### 🟡 P1 — 强烈建议优先做（作品集加分项）
- [1. 全文搜索（SQLite FTS5）](#1-全文搜索sqlite-fts5)
- [2. 全局错误边界（ErrorBoundary + 主进程兜底）](#2-全局错误边界errorboundary--主进程兜底)
- [3. Loading / Empty / Error 三态规范](#3-loading--empty--error-三态规范)
- [4. 数据库安全加固（crud 白名单）](#4-数据库安全加固crud-白名单)

### 🟢 P2 — 让作品更完整
- [5. 自动更新（electron-updater 落地）](#5-自动更新electron-updater-落地)
- [6. 主题切换（暗色模式）](#6-主题切换暗色模式)
- [7. 文档版本历史（撤销/重做升级版）](#7-文档版本历史撤销重做升级版)
- [8. 国际化 i18n](#8-国际化-i18n)

### 🔵 P3 — 进阶能力
- [9. 多窗口 / 标签页](#9-多窗口--标签页)
- [10. 数据导入导出（Markdown / JSON）](#10-数据导入导出markdown--json)
- [11. 数据同步（WebDAV / 自建后端）](#11-数据同步webdav--自建后端)
- [12. Web Worker 跑大文档解析](#12-web-worker-跑大文档解析)
- [13. 富文本插件（代码高亮 / 公式 / 思维导图）](#13-富文本插件代码高亮--公式--思维导图)

---

## 1. 全文搜索（SQLite FTS5）

**背景**
当前 `documentRepo.search` 只支持 `title LIKE %xxx%`，无法搜正文，且 LIKE 走全表扫描。

**价值**
- 笔记类应用的核心功能，作品面试必问
- FTS5 是 SQLite 内置的全文搜索引擎，无需额外依赖

**实现思路**
1. 新建虚拟表（content 表）：
   ```sql
   CREATE VIRTUAL TABLE documents_fts USING fts5(
     title, content, content='documents', content_rowid='id'
   );
   ```
2. 写三个 trigger：`AFTER INSERT / UPDATE / DELETE` 同步 documents 和 documents_fts
3. 加索引路由 `searchAllDocuments(keyword)`，SQL 形如：
   ```sql
   SELECT d.* FROM documents d
   JOIN documents_fts f ON d.id = f.rowid
   WHERE documents_fts MATCH ?
   ORDER BY rank;
   ```
4. UI 加全局搜索框（顶部 navbar `Ctrl+K`），下拉显示命中片段

**验收标准**
- 输入"Vue"能搜到内容含"Vue"的文档
- 删除/修改文档后，搜索结果同步
- 1000 条文档下搜索 < 50ms

**参考**
- SQLite 官方文档：https://www.sqlite.org/fts5.html
- 关键词：`porter`、`tokenize='unicode61'`

---

## 2. 全局错误边界（ErrorBoundary + 主进程兜底）

**背景**
当前主进程某个 repo 抛错会被 `router.template.ts` 的 try/catch 兜住，但渲染端 Vue 组件抛错会冒到顶层导致白屏。

**价值**
- 任何单组件错误不破坏整个应用
- 面试展示"我考虑过稳定性"

**实现思路**
1. 写一个 `ErrorBoundary.vue` 组件（Vue 3 用 `onErrorCaptured` 钩子）
2. 在 `App.vue` 里包一层
3. 主进程也加兜底：
   ```typescript
   process.on('uncaughtException', (err) => {
     dialog.showErrorBox('未捕获错误', err.stack || err.message)
     log.error('uncaughtException', err)
   })
   ```
4. 渲染端 `app.config.errorHandler` 上报到一个简单日志表

**验收标准**
- 手动 `throw new Error()` 在某个子组件里，App 其他部分仍能操作
- 关闭重启应用后错误日志可查

---

## 3. Loading / Empty / Error 三态规范

**背景**
当前每个页面单独处理 loading 和空态，风格不统一，缺错误态。

**价值**
- 用户体验一致性
- 减少重复代码

**实现思路**
1. 写 3 个全局组件：`AppLoading.vue` / `AppEmpty.vue` / `AppError.vue`
2. 约定 prop：`{ loading, error, empty, data }`
3. 写一个 `useResource<T>(loader)` 组合式函数自动管理三态：
   ```typescript
   const { data, loading, error, refresh } = useResource(() => api.getDocuments())
   ```
4. 模板里：
   ```vue
   <AppLoading v-if="loading" />
   <AppError v-else-if="error" :error="error" @retry="refresh" />
   <AppEmpty v-else-if="!data.length" />
   <List v-else :data="data" />
   ```

**验收标准**
- 所有视图统一三态，零 try/catch 散落
- 新页面接入成本 < 10 行

---

## 4. 数据库安全加固（crud 白名单）

**背景**
`crud.ts` 的 `find/update/delete` 直接拼接字段名，存在理论 SQL 注入风险。
虽然现在所有调用方都是内部 repo，参数固定，但作为作品需要更严谨。

**价值**
- 展示安全意识
- 防御性编程习惯

**实现思路**
1. 给 `crud.ts` 加表-字段白名单：
   ```typescript
   const SCHEMA_WHITELIST = {
     knowledges: ['id', 'name', 'description', 'created_at', 'updated_at'],
     documents: ['id', 'knowledge_id', 'title', 'content', 'is_starred', 'created_at', 'updated_at', 'last_edited_at'],
   } as const
   ```
2. `find/where` 时校验 key 在白名单内，否则 throw
3. 加单元测试覆盖：
   - 非法 key → 抛错
   - 合法 key → 正常执行

**验收标准**
- `crud.find('documents', { '; DROP TABLE documents --': 1 })` 抛错而不是执行
- 加 ≥5 个单测用例

**参考**
- `vitest` 跑单测：`npm i -D vitest`，加 `"test": "vitest"`

---

## 5. 自动更新（electron-updater 落地）

**背景**
`package.json` 已经引入了 `electron-updater`，但完全没配置。

**价值**
- 用户体验：免手动下载安装包
- 作品完整度

**实现思路**
1. 在 `electron-builder.yml` 配 `publish`：
   ```yaml
   publish:
     provider: github
     owner: <your-name>
     repo: electron-notebook
   ```
2. 主进程 `app.whenReady` 里调用 `autoUpdater.checkForUpdates()`
3. 监听 `update-available` / `update-downloaded` 事件，用 `dialog` 弹窗提示
4. 渲染端订阅更新状态（通过 IPC 推）

**验收标准**
- 推送一个测试版本到 GitHub Releases
- 旧版应用启动时弹窗提示更新
- 点击「立即重启」后自动安装

**参考**
- 官方文档：https://www.electron.build/auto-update
- 代码签名（macOS 必需）：https://www.electron.build/code-signing

---

## 6. 主题切换（暗色模式）

**背景**
现在只有浅色主题。暗色模式是桌面应用标配。

**价值**
- 视觉作品集加分
- 用户体验提升

**实现思路**
1. 用 CSS 变量定义所有颜色：
   ```css
   :root {
     --bg-primary: #fff;
     --text-primary: #333;
     /* ... */
   }
   [data-theme='dark'] {
     --bg-primary: #1e1e1e;
     --text-primary: #e0e0e0;
   }
   ```
2. Element Plus 主题：项目根加 `theme` 变量 + `unplugin-vue-components` 配置
3. 在 BaseNavbar 加切换按钮，存到 `useSettingsStore`（pinia），持久化到 `localStorage`
4. 应用启动时 `document.documentElement.dataset.theme = settings.theme`

**验收标准**
- 切换主题后所有页面（含 Element Plus 组件）立即生效
- 重启应用后保持上次主题

**参考**
- Element Plus 主题定制：https://element-plus.org/zh-CN/guide/theming.html

---

## 7. 文档版本历史（撤销/重做升级版）

**背景**
当前编辑器只有 wangeditor 自带的撤销/重做，**关闭应用后历史消失**。

**价值**
- 用户容错能力
- 作品差异化亮点

**实现思路**
1. 新建表 `document_history`：
   ```sql
   CREATE TABLE document_history (
     id          INTEGER PRIMARY KEY AUTOINCREMENT,
     document_id INTEGER NOT NULL,
     content     TEXT NOT NULL,
     created_at  TEXT NOT NULL,
     FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
   );
   ```
2. Edit.vue 自动保存成功后，**节流地**（每 30s 或 200 字）写一条 history
3. 顶部加「历史版本」按钮，弹窗显示时间线，可预览/恢复
4. 用 diff 算法（`diff-match-patch`）展示"相比当前版本"高亮差异

**验收标准**
- 文档可恢复到 30 分钟前的状态
- 历史版本不影响当前编辑（独立存储）

---

## 8. 国际化 i18n

**背景**
目前所有 UI 文案是硬编码中文。

**价值**
- 作品集通用性（外企/海外面试加分）
- 真实 i18n 实践

**实现思路**
1. 装 `vue-i18n@9`
2. 抽离文案到 `src/renderer/src/locales/zh-CN.json` 和 `en-US.json`
3. `main.ts` 注册 i18n
4. 模板里用 `$t('home.create')` 或 `t('home.create')`
5. 顶部加语言切换

**验收标准**
- 切换语言后所有页面文案（含 Element Plus）变化
- 支持中英双语

---

## 9. 多窗口 / 标签页

**背景**
现在只有一个主窗口，多文档需要切换。

**价值**
- 接近真实笔记应用形态（Notion / 语雀都有）
- 展示 Electron 多窗口能力

**实现思路**
1. 文档右键 → 「在新窗口打开」创建 `BrowserWindow`
2. 多个文档用 BrowserView 或 webContents 切换
3. 窗口间用 `ipcMain.emit/broadcast` 同步状态
4. 主窗口记录「最近打开的窗口」用于菜单恢复

**验收标准**
- 能同时打开 ≥ 3 个文档窗口
- 关闭主窗口时所有子窗口一并关闭（带确认）

---

## 10. 数据导入导出（Markdown / JSON）

**背景**
- 用户的笔记是「数据资产」，必须有可迁移性
- 现在的数据完全锁在 SQLite 文件里

**价值**
- 用户信任（"我随时能带走我的数据"）
- 作品集亮点

**实现思路**
1. 导出：
   - 单文档 → `.md`（用 `turndown` 把 HTML 转 Markdown）
   - 全量 → `.json`（用 `JSON.stringify`）
2. 导入：
   - Markdown → wangeditor 解析 → 存 documents 表
   - JSON → 校验 schema → 批量插入
3. UI：知识库右上角加 `⋯` 菜单：「导出全部」「导入」
4. 文件对话框用 `dialog.showSaveDialog/showOpenDialog`

**验收标准**
- 导出的 Markdown 用 Typora 打开格式正常
- 导入的 Markdown 在编辑器里正常显示
- 导入时冲突策略（跳过/覆盖/重命名）可配

**参考**
- HTML→MD：`turndown` 库
- 文件对话框：`electron.dialog` API

---

## 11. 数据同步（WebDAV / 自建后端）

**背景**
本地优先 + 多设备是未来趋势。

**价值**
- 高级功能，作品集差异化
- 真实业务场景

**实现思路**
1. 同步协议：基于「最后写入胜出」(LWW) + 字段级合并
2. 远端存储：先做 WebDAV（坚果云/NextCloud 都能用），后续可换自建
3. 增量同步：客户端记录 `lastSyncedAt`，只传变更
4. 冲突处理：保留两个版本，用户手动选择
5. 后台定时 + 手动触发两种模式

**验收标准**
- A 设备写 → B 设备同步后能看见（延迟 < 30s）
- 同字段冲突时弹出选择对话框

---

## 12. Web Worker 跑大文档解析

**背景**
万字以上文档的 Markdown 解析/搜索高亮会卡主线程。

**价值**
- 性能优化展示
- 现代 Web 能力

**实现思路**
1. electron-vite 的 worker 配置：加 `?worker` 后缀
2. 把 `turndown` 解析、正则提取标签、查找高亮都放 worker
3. 主线程 `postMessage` 传 markdown 字符串，worker 回 `{tokens, matches}`

**验收标准**
- 5 万字文档打开不卡顿（FPS ≥ 50）
- Worker 报错能优雅降级到主线程执行

---

## 13. 富文本插件（代码高亮 / 公式 / 思维导图）

**背景**
wangeditor 插件机制完善，集成几个能拉开差距。

**价值**
- 作品视觉冲击力
- 真实使用场景

**实现思路**
1. **代码高亮**：`@wangeditor/plugin-code-highlight`，用 `prismjs` 渲染
2. **数学公式**：`@wangeditor/plugin-formula`，基于 KaTeX
3. **Markdown 双向转换**：`@wangeditor/plugin-md`
4. **目录大纲**：基于 heading 节点自动生成右侧大纲

**验收标准**
- 写一段 ` ```ts ` 代码块能高亮显示
- 写 `$E=mc^2$` 能渲染公式

---

## 🎓 优先级建议

如果你要把这个项目作为**作品集**对外，建议至少完成 P1 四项：

1. ✅ 全文搜索（必做）
2. ✅ 全局错误边界（必做）
3. ✅ 三态规范（必做）
4. ✅ 安全加固（必做）

这四项覆盖了 **数据能力、稳定性、UX、安全** 四个作品集核心评估维度。

时间充裕再做 P2 里的 **主题切换**（视觉加分），时间有限就跳过。

---

## 📝 实施模板

每条改进点建议按这个流程做：

1. **建 issue / 分支**：`feat/xxx-xxx`
2. **写测试或验收用例**（可选但推荐）
3. **改代码**（遵循现有架构：主进程先加 repo + 路由，再改渲染端）
4. **跑 typecheck**：`npm run typecheck`
5. **手动跑 dev 验证**
6. **更新 README**（如果对用户可见）
7. **commit**：`feat(scope): description`

---

## 💡 灵感来源

- [Notion 风格编辑器](https://www.notion.so)
- [语雀](https://www.yuque.com)
- [Obsidian](https://obsidian.md) —— 本地优先 + Markdown
- [Anytype](https://anytype.io) —— P2P 同步

---

> 🟢 写完一个改进点，更新本文件，给对应条目打 ✅
