/**
 * Pinia 状态管理
 *
 * 📚 知识点：
 * - setup-style store（composition API）和 option-style store 两种写法。
 *   这里保留原来的 option-style，写起来简单，新人也好理解。
 * - MenuItem 类型跟 src/renderer/src/interface/navbar.ts 重复了，
 *   改用本文件统一定义，避免双份。
 */

import { defineStore } from 'pinia'
import type { Component } from 'vue'
import type { DocumentDTO } from '../utils/types'

export { useThemeStore } from '../theme/themes'
export type { ThemeId } from '../theme/themes'

// 导航栏菜单项
export interface NavbarMenuItem {
  id?: number
  name: string
  icon?: Component
  /** 知识库自定义 emoji，只用于侧栏子项 */
  emoji?: string
  path: string
  children?: NavbarMenuItem[]
}

// 文档 store
export const useDocumentStore = defineStore('document', {
  state: () => ({
    docId: '' as string | number, // 改成 string | number，兼容前端 UUID 和数据库自增 ID
  }),
  actions: {
    setDocId(docId: string | number) {
      this.docId = docId
    },
  },
})

// 知识库 store（侧边栏用）
export const useNavbarStore = defineStore('navbar', {
  state: () => ({
    knowledgeList: [] as NavbarMenuItem[],
  }),
  actions: {
    /** 整体替换（首次加载用） */
    setKnowledgeList(list: NavbarMenuItem[]) {
      this.knowledgeList = list
    },
    /** 新增一个（新建知识库后用） */
    appendKnowledge(item: NavbarMenuItem) {
      this.knowledgeList.push(item)
    },
    /** 按 id 删除 */
    removeKnowledge(id: number) {
      this.knowledgeList = this.knowledgeList.filter((k) => k.id !== id)
    },
  },
})

// 文档 store（新）：统一管当前编辑的文档
export const useEditingDocumentStore = defineStore('editingDocument', {
  state: () => ({
    current: null as DocumentDTO | null,
    /** 自动保存节流定时器 id */
    saveTimer: null as ReturnType<typeof setTimeout> | null,
  }),
  actions: {
    setCurrent(doc: DocumentDTO | null) {
      this.current = doc
    },
  },
})
