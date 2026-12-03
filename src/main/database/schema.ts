/**
 * 数据库 Schema 管理
 *
 * 📚 知识点（主进程学习向）：
 * - 把所有建表 SQL 集中到这一个文件，是"迁移文件"思想的入门版。
 *   好处：表结构变更历史清晰可追溯，方便代码审查。
 * - SQLite 没有 BOOLEAN 类型，用 INTEGER 0/1 表示。读出来在 repo 层转换成 boolean。
 * - 外键约束 ON DELETE CASCADE：删除知识库时自动删除其下所有文档，避免孤儿数据。
 *   ⚠️ 但 SQLite 默认不开启外键，需要 db.pragma('foreign_keys = ON')。
 *   我把这个放在 config.ts 里。
 * - 索引：对常用查询字段建索引，能极大提升查询速度。
 *   注意：索引不是越多越好，写操作会变慢，要按查询频率权衡。
 */

export const SCHEMAS: string[] = [
  // ============================================================
  // 知识库表
  // ============================================================
  `CREATE TABLE IF NOT EXISTS knowledges (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL,
    description  TEXT,
    icon         TEXT    NOT NULL DEFAULT '📖',
    created_at   TEXT    NOT NULL,
    updated_at   TEXT    NOT NULL
  )`,

  // ============================================================
  // 文档/小记表（统一表）
  // ------------------------------------------------------------
  // 设计要点：
  // 1. knowledge_id 为 NULL 表示这是一条"小记"（不属于任何知识库）
  // 2. knowledge_id 有值表示这条文档归属于某个知识库
  // 3. is_starred 用 0/1 表示是否收藏
  // 4. last_edited_at 单独拿出来，方便首页"最近编辑"排序
  // ============================================================
  `CREATE TABLE IF NOT EXISTS documents (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    knowledge_id    INTEGER,
    title           TEXT    NOT NULL DEFAULT '未命名文档',
    content         TEXT    NOT NULL DEFAULT '',
    is_starred      INTEGER NOT NULL DEFAULT 0,
    created_at      TEXT    NOT NULL,
    updated_at      TEXT    NOT NULL,
    last_edited_at  TEXT    NOT NULL,
    FOREIGN KEY (knowledge_id) REFERENCES knowledges(id) ON DELETE CASCADE
  )`,

  // ============================================================
  // 索引（按查询频率建）
  // ============================================================
  // 按知识库查询文档（DocumentMenu / 知识库详情页）
  `CREATE INDEX IF NOT EXISTS idx_documents_knowledge_id
     ON documents(knowledge_id)`,

  // 收藏夹查询（Stars 页面）
  `CREATE INDEX IF NOT EXISTS idx_documents_is_starred
     ON documents(is_starred)`,

  // 首页"最近编辑"排序（Home 页 HomeDocList）
  // DESC 索引让 ORDER BY ... DESC 也能用上索引
  `CREATE INDEX IF NOT EXISTS idx_documents_last_edited_at
     ON documents(last_edited_at DESC)`,

  // 小记列表：knowledge_id IS NULL + 按编辑时间倒序
  `CREATE INDEX IF NOT EXISTS idx_documents_notes_edited
     ON documents(last_edited_at DESC) WHERE knowledge_id IS NULL`,

  // 收藏列表：只覆盖已收藏的行
  `CREATE INDEX IF NOT EXISTS idx_documents_starred_edited
     ON documents(last_edited_at DESC) WHERE is_starred = 1`,
]
