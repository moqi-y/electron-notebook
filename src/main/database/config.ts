import Database from 'better-sqlite3';

const db = new Database('notebook.db', {
    verbose: console.log
});

db.pragma('journal_mode = WAL');  // 提升性能
db.pragma('encoding = "UTF-8"');  // 设置编码

export default db;