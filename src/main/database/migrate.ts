/**
 * 数据库迁移（启动时建表）
 *
 * 📚 知识点（主进程学习向）：
 * - Electron 主进程的生命周期入口是 app.whenReady()，
 *   只有在这个回调里才能用 BrowserWindow、ipcMain 等 API。
 *   所以建表必须在这里或更早完成（better-sqlite3 不强制，但语义上更清晰）。
 * - 真正的生产级迁移会用 timestamp 记录已执行的迁移脚本，
 *   但对于桌面应用来说，启动时全部 CREATE IF NOT EXISTS 足够简单可靠。
 * - db.transaction() 包一层，能让所有建表在一个事务里完成，
 *   要么全成、要么全不成，避免半成品状态。
 * - 旧 schema 兼容：用户本机可能已经有过老版本的 db 文件，
 *   CREATE TABLE IF NOT EXISTS 不会修改已存在的表结构，
 *   所以对老表需要用 ALTER TABLE RENAME COLUMN 升级。
 *   （SQLite 3.25+ 支持，Electron 39 自带的 SQLite 满足）
 */

import db from './config'
import { SCHEMAS } from './schema'

interface ColumnInfo {
  cid: number
  name: string
  type: string
  notnull: number
  dflt_value: unknown
  pk: number
}

function getColumns(table: string): string[] {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as ColumnInfo[]
  return rows.map((r) => r.name)
}

function tableExists(table: string): boolean {
  const result = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?")
    .get(table)
  return !!result
}

/**
 * 兼容历史版本 schema
 * 用户的 db 文件可能从早期版本带过来（驼峰列名 / 废弃的 knowledge_contents 表）
 * 在新 schema 之前先把它们对齐
 */
function migrateLegacySchema(): void {
  // 1. knowledges 表：createdAt/updatedAt → created_at/updated_at
  if (tableExists('knowledges')) {
    const cols = getColumns('knowledges')
    if (cols.includes('createdAt') && !cols.includes('created_at')) {
      console.log('[migrate] 升级 knowledges: createdAt → created_at')
      db.exec(`
        ALTER TABLE knowledges RENAME COLUMN createdAt TO created_at;
        ALTER TABLE knowledges RENAME COLUMN updatedAt  TO updated_at;
      `)
    }
  }

  // 2. 知识库图标：旧库没有 icon 列
  if (tableExists('knowledges')) {
    const cols = getColumns('knowledges')
    if (!cols.includes('icon')) {
      console.log('[migrate] 升级 knowledges: 增加 icon')
      db.exec(`ALTER TABLE knowledges ADD COLUMN icon TEXT NOT NULL DEFAULT '📖'`)
    }
  }

  // 3. 删除已废弃的 knowledge_contents 表（旧版本的"内容表"已并入 documents）
  if (tableExists('knowledge_contents')) {
    console.log('[migrate] 删除已废弃的 knowledge_contents 表')
    db.exec('DROP TABLE IF EXISTS knowledge_contents')
  }
}

export function runMigrations(): void {
  console.log('[migrate] 开始初始化数据库...')

  const migrate = db.transaction(() => {
    // 第一步：兼容旧 schema
    migrateLegacySchema()
    // 第二步：建新表
    for (const sql of SCHEMAS) {
      db.exec(sql)
    }
  })

  migrate()
  console.log('[migrate] 数据库初始化完成 ✓')
}
