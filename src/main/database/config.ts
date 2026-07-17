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


console.log("userDataPath:", userDataPath);

// 2. 确保目录存在（最佳实践）
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}

// 3. 组合出数据库文件的完整路径
const dbPath = path.join(userDataPath, 'notebook.db');

console.log("dbPath：",dbPath)
const db = new Database(dbPath, {
    verbose: console.log
});

db.pragma('journal_mode = WAL');  // 提升性能
db.pragma('encoding = "UTF-8"');  // 设置编码


export default db;
