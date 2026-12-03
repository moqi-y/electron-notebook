/**
 * 渲染端共享类型（跟主进程 src/main/database/types.ts 里的 DTO 保持一致）
 * 两边都用手写同步 —— 改一边记得改另一边
 */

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
