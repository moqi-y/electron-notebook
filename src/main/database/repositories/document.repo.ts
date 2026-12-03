/**
 * 文档/小记 Repository
 *
 * 📚 知识点（主进程学习向）：
 * - "小记" = knowledge_id IS NULL 的文档。这种查询用 `=` 查不到（SQL 三值逻辑的坑），
 *   所以这里必须直接用 db.prepare() 拼条件，不能走 crud.find()。
 * - SQLite 的三值逻辑是面试常考点：TRUE / FALSE / NULL。
 *   `NULL = NULL` 不是 TRUE，是 NULL，所以 WHERE 条件不会命中。
 * - 业务字段命名：方法参数用 camelCase（业务语言），数据库列用 snake_case（SQL 传统）。
 *   repo 这一层做转换，外部世界不需要知道。
 */

import db from '../config'
import crud from '../crud'
import type { Document as DocumentRow, DocumentDTO } from '../types'

function toDTO(row: DocumentRow): DocumentDTO {
  return {
    id: row.id,
    knowledgeId: row.knowledge_id,
    title: row.title,
    content: row.content,
    isStarred: row.is_starred === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastEditedAt: row.last_edited_at,
  }
}

/** 列表只取元数据，正文留给 getDocument，避免首页/侧栏把整篇 HTML 读进内存 */
const META_COLUMNS =
  'id, knowledge_id, title, is_starred, created_at, updated_at, last_edited_at'

type DocumentMetaRow = Omit<DocumentRow, 'content'>

function toMetaDTO(row: DocumentMetaRow): DocumentDTO {
  return toDTO({ ...row, content: '' })
}

function escapeLike(keyword: string): string {
  return keyword.replace(/[\\%_]/g, (ch) => `\\${ch}`)
}

// 查询过滤条件
export interface DocumentFilter {
  knowledgeId?: number | null // null = 只查"小记"；undefined = 不限
  isStarred?: boolean
  keyword?: string // 模糊搜索标题
}

export const documentRepo = {
  /**
   * 创建文档/小记
   * knowledgeId 为 null/undefined 表示创建"小记"
   */
  create(payload: {
    title?: string
    content?: string
    knowledgeId?: number | null
  }): DocumentDTO {
    const now = new Date().toISOString()
    const data = {
      knowledge_id: payload.knowledgeId ?? null,
      title: payload.title || '未命名文档',
      content: payload.content || '',
      is_starred: 0,
      created_at: now,
      updated_at: now,
      last_edited_at: now,
    }
    const result = crud.add('documents', data)
    return {
      id: Number(result.id),
      knowledgeId: data.knowledge_id,
      title: data.title,
      content: data.content,
      isStarred: false,
      createdAt: now,
      updatedAt: now,
      lastEditedAt: now,
    }
  },

  /**
   * 查询文档列表
   * 重要：knowledgeId=null 要用 IS NULL，不能用 = NULL（SQLite 三值逻辑）
   */
  list(filter: DocumentFilter = {}): DocumentDTO[] {
    const conditions: string[] = []
    const values: unknown[] = []

    if (filter.knowledgeId !== undefined) {
      if (filter.knowledgeId === null) {
        conditions.push('knowledge_id IS NULL')
      } else {
        conditions.push('knowledge_id = ?')
        values.push(filter.knowledgeId)
      }
    }

    if (filter.isStarred !== undefined) {
      conditions.push('is_starred = ?')
      values.push(filter.isStarred ? 1 : 0)
    }

    if (filter.keyword) {
      conditions.push(`title LIKE ? ESCAPE '\\'`)
      values.push(`%${escapeLike(filter.keyword)}%`)
    }

    const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : ''
    const sql = `SELECT ${META_COLUMNS} FROM documents${where} ORDER BY last_edited_at DESC`

    const rows = db.prepare(sql).all(...values) as DocumentMetaRow[]
    return rows.map(toMetaDTO)
  },

  /**
   * 按 ID 查询
   */
  findById(id: number): DocumentDTO | null {
    const row = crud.findOne('documents', { id }) as DocumentRow | undefined
    return row ? toDTO(row) : null
  },

  /**
   * 更新文档（保存编辑内容 / 改标题 / 切换收藏 / 移动到别的知识库）
   *
   * ⚠️ 时间戳语义（很重要）：
   * - last_edited_at 只在「内容或标题真的变了」时刷新。
   *   它驱动首页"最近浏览记录"的排序，如果收藏/移动这种元数据操作也刷新它，
   *   用户收藏一篇半年前的文档，它会瞬间跳到列表第一条 —— 那是错的。
   * - updated_at 任何字段变化都刷新（它是"这一行最后一次被写过"）。
   */
  update(
    id: number,
    data: {
      title?: string
      content?: string
      isStarred?: boolean
      knowledgeId?: number | null
    }
  ): boolean {
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }

    // 只有正文/标题变化才算"编辑过"，才动 last_edited_at
    const contentChanged = data.title !== undefined || data.content !== undefined
    if (contentChanged) {
      updateData.last_edited_at = updateData.updated_at
    }

    if (data.title !== undefined) updateData.title = data.title
    if (data.content !== undefined) updateData.content = data.content
    if (data.isStarred !== undefined) updateData.is_starred = data.isStarred ? 1 : 0
    if (data.knowledgeId !== undefined) updateData.knowledge_id = data.knowledgeId

    const result = crud.update('documents', updateData, { id })
    return result.changes > 0
  },

  /**
   * 切换收藏状态（UI 上的星标点击就用这个）
   *
   * 用单条 UPDATE 完成"读-改-写"，避免 findById + update 两次往返。
   * 注意这里刻意不走 update()：收藏是元数据操作，不该刷新 last_edited_at。
   */
  toggleStar(id: number): boolean {
    const now = new Date().toISOString()
    const result = db
      .prepare('UPDATE documents SET is_starred = 1 - is_starred, updated_at = ? WHERE id = ?')
      .run(now, id)
    return result.changes > 0
  },

  /**
   * 删除文档
   */
  remove(id: number): boolean {
    const result = crud.delete('documents', { id })
    return result.changes > 0
  },

  /**
   * 最近编辑的 N 篇文档（首页"编辑过" tab 用）
   */
  recentlyEdited(limit = 10): DocumentDTO[] {
    const rows = db
      .prepare(
        `SELECT ${META_COLUMNS} FROM documents ORDER BY last_edited_at DESC LIMIT ?`
      )
      .all(limit) as DocumentMetaRow[]
    return rows.map(toMetaDTO)
  },
}
