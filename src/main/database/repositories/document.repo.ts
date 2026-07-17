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
      conditions.push('title LIKE ?')
      values.push(`%${filter.keyword}%`)
    }

    const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : ''
    const sql = `SELECT * FROM documents${where} ORDER BY last_edited_at DESC`

    const rows = db.prepare(sql).all(...values) as DocumentRow[]
    return rows.map(toDTO)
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
   * 任何更新都会刷新 updated_at 和 last_edited_at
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
    const now = new Date().toISOString()
    const updateData: Record<string, unknown> = {
      updated_at: now,
      last_edited_at: now,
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
   */
  toggleStar(id: number): boolean {
    const doc = this.findById(id)
    if (!doc) return false
    return this.update(id, { isStarred: !doc.isStarred })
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
      .prepare('SELECT * FROM documents ORDER BY last_edited_at DESC LIMIT ?')
      .all(limit) as DocumentRow[]
    return rows.map(toDTO)
  },
}
