import { app } from 'electron';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { is } from '@electron-toolkit/utils'

// 1. 获取用户数据目录
let userDataPath = '';
if (is.dev) {
    userDataPath = path.resolve(__dirname, '../../src/db')
} else {
    userDataPath = app.getPath('userData')
}


// 2. 确保目录存在（最佳实践）
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}

// 3. 组合出数据库文件的完整路径
const dbPath = path.join(userDataPath, 'notebook.db');

if (is.dev) {
    console.log('[db] 路径：', dbPath);
}

const db = new Database(dbPath, {
    // 只在开发环境打印 SQL。生产开着会把笔记正文写进日志文件。
    verbose: is.dev ? console.log : undefined
});

db.pragma('journal_mode = WAL');  // WAL 模式：读写并发不互斥
db.pragma('encoding = "UTF-8"');  // 编码：避免中文乱码
db.pragma('foreign_keys = ON');  // ⚠️ 关键：开启外键约束（SQLite 默认是关闭的）
// 否则 documents.knowledge_id REFERENCES knowledges(id) ON DELETE CASCADE 不生效

export default db;
