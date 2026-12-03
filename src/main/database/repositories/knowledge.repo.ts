/**
 * 知识库 Repository（数据访问层）
 *
 * 📚 知识点（主进程学习向）：
 * - Repository 模式：把"业务想要的语言"和"数据库的 SQL"隔离开。
 *   路由层只问 repo："给我所有知识库"，repo 才知道具体怎么查。
 *   未来如果换 MySQL/PostgreSQL，只改 repo，路由和 UI 都不动。
 * - 这一层是"主进程业务逻辑"的所在地。尽量保持薄、可测试。
 * - SQL 写在 repo 里或者更下一层（crud.ts）都行，这里我用了一半直接 db.prepare()、
 *   一半 crud.ts，看场景：复杂查询直接 prepare，简单 CRUD 走 crud.ts。
 */

import db from '../config'
import crud from '../crud'
import type { Knowledge, KnowledgeDTO } from '../types'

const DEFAULT_ICON = '📖'

function normalizeIcon(icon?: string): string {
  const value = (icon ?? '').trim()
  if (!value || Array.from(value).length > 4) return DEFAULT_ICON
  return value
}

// Entity -> DTO 的转换器
function toDTO(row: Knowledge): KnowledgeDTO {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    icon: row.icon || DEFAULT_ICON,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export const knowledgeRepo = {
  /**
   * 创建知识库
   */
  create(payload: { name: string; description?: string; icon?: string }): KnowledgeDTO {
    const now = new Date().toISOString()
    const icon = normalizeIcon(payload.icon)
    const result = crud.add('knowledges', {
      name: payload.name,
      icon,
      description: payload.description ?? null,
      created_at: now,
      updated_at: now,
    })
    return {
      id: Number(result.id),
      name: payload.name,
      description: payload.description ?? null,
      icon,
      createdAt: now,
      updatedAt: now,
    }
  },

  /**
   * 获取所有知识库
   */
  list(): KnowledgeDTO[] {
    const rows = db
      .prepare('SELECT * FROM knowledges ORDER BY updated_at DESC')
      .all() as Knowledge[]
    return rows.map(toDTO)
  },

  /**
   * 按 ID 查询
   */
  findById(id: number): KnowledgeDTO | null {
    const row = crud.findOne('knowledges', { id }) as Knowledge | undefined
    return row ? toDTO(row) : null
  },

  /**
   * 更新知识库（局部更新）
   * 注意：updated_at 始终会被刷新
   */
  update(
    id: number,
    data: { name?: string; description?: string | null; icon?: string }
  ): boolean {
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }
    if (data.name !== undefined) updateData.name = data.name
    if (data.description !== undefined) updateData.description = data.description
    if (data.icon !== undefined) updateData.icon = normalizeIcon(data.icon)

    const result = crud.update('knowledges', updateData, { id })
    return result.changes > 0
  },

  /**
   * 删除知识库
   * 因为外键 ON DELETE CASCADE，其下所有 documents 会被自动删除
   */
  remove(id: number): boolean {
    const result = crud.delete('knowledges', { id })
    return result.changes > 0
  },
}
