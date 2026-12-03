/**
 * 数据库类型定义
 *
 * 📚 知识点：
 * - Entity 类型（Knowledge / Document）严格对应数据库行结构（snake_case）
 * - DTO（Data Transfer Object）是给上层（repo、IPC、渲染端）用的（camelCase）
 * - 为什么要分开？数据库列名是历史包袱（下划线是 SQL 传统），
 *   但 JS/TS 社区习惯 camelCase。在 repo 层做转换，业务层就只看 DTO。
 * - 0 | 1 这种字面量类型比 boolean 更严格：编译期就能保证不会传奇怪的值进 DB。
 */

// ============================================================
// 实体类型（Entity）—— 与数据库行结构一一对应
// ============================================================
export interface Knowledge {
  id: number
  name: string
  description: string | null
  icon: string
  created_at: string
  updated_at: string
}

export interface Document {
  id: number
  knowledge_id: number | null
  title: string
  content: string
  is_starred: 0 | 1
  created_at: string
  updated_at: string
  last_edited_at: string
}

// ============================================================
// DTO 类型 —— 给业务层、IPC、渲染端用
// ============================================================
export interface KnowledgeDTO {
  id: number
  name: string
  description: string | null
  icon: string
  createdAt: string
  updatedAt: string
}

export interface DocumentDTO {
  id: number
  knowledgeId: number | null // null = 小记
  title: string
  content: string
  isStarred: boolean
  createdAt: string
  updatedAt: string
  lastEditedAt: string
}

// ============================================================
// IPC 统一返回格式
// ============================================================
export type RpcResponse<T = unknown> =
  | { status: 'success'; message?: string; data: T }
  | { status: 'error'; message: string }

export const ok = <T>(data: T, message?: string): RpcResponse<T> => ({
  status: 'success',
  message,
  data,
})

export const fail = (message: string): RpcResponse<never> => ({
  status: 'error',
  message,
})
