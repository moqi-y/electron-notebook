/**
 * 路由模板：所有 IPC 事件的统一入口
 *
 * 📚 知识点（主进程学习向）：
 * - 这种"统一收口 + 路由分发"的模式叫 Front Controller。
 *   渲染端只用记住一个 IPC 名字 `call-main`，剩下的靠 payload 里的 `name` 字段路由。
 *   好处：减少 IPC 通道数量、好做日志/权限拦截、协议升级更平滑。
 * - 路由 handler 应该是"薄"的：参数校验 + 调 repo + 包返回值。
 *   业务逻辑放 repo，不要堆在路由里。
 * - try/catch 写在路由层：让渲染端收到的永远是结构化响应，不会因为某个 repo 抛错就崩。
 */

import { EventRoute } from './EventRoute'
import { knowledgeRepo } from '../database/repositories/knowledge.repo'
import { documentRepo } from '../database/repositories/document.repo'
import { ok, fail, type RpcResponse } from '../database/types'
import { exportPdf, saveExportFile, type ExportExtension } from '../export/export-file'
import { uploadEditorImage, type UploadImagePayload } from '../export/upload-image'

// ============================================================
// 知识库相关路由
// ============================================================

const knowledgeRouters: EventRoute[] = [
  new EventRoute('createKnowledge', (payload: { name: string; description?: string; icon?: string }): RpcResponse => {
    try {
      if (!payload?.name?.trim()) return fail('知识库名称不能为空')
      const data = knowledgeRepo.create(payload)
      return ok(data, '知识库创建成功')
    } catch (e) {
      return fail(`知识库创建失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('getKnowledgeList', (): RpcResponse => {
    try {
      const data = knowledgeRepo.list()
      return ok(data, '获取成功')
    } catch (e) {
      return fail(`获取知识库列表失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('getKnowledge', (payload: { id: number }): RpcResponse => {
    try {
      const data = knowledgeRepo.findById(payload.id)
      if (!data) return fail('知识库不存在')
      return ok(data)
    } catch (e) {
      return fail(`获取知识库失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('updateKnowledge', (payload: { id: number; name?: string; description?: string; icon?: string }): RpcResponse => {
    try {
      const success = knowledgeRepo.update(payload.id, {
        name: payload.name,
        description: payload.description,
        icon: payload.icon,
      })
      return success ? ok(null, '更新成功') : fail('知识库不存在')
    } catch (e) {
      return fail(`更新知识库失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('deleteKnowledge', (payload: { id: number }): RpcResponse => {
    try {
      const success = knowledgeRepo.remove(payload.id)
      return success ? ok(null, '知识库已删除') : fail('知识库不存在')
    } catch (e) {
      return fail(`删除知识库失败: ${(e as Error).message}`)
    }
  }),
]

// ============================================================
// 文档/小记相关路由
// ============================================================

const documentRouters: EventRoute[] = [
  new EventRoute('createDocument', (payload?: {
    title?: string
    content?: string
    knowledgeId?: number | null
  }): RpcResponse => {
    try {
      const data = documentRepo.create(payload || {})
      return ok(data, '文档创建成功')
    } catch (e) {
      return fail(`创建文档失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('getDocuments', (payload?: {
    knowledgeId?: number | null
    isStarred?: boolean
    keyword?: string
  }): RpcResponse => {
    try {
      const data = documentRepo.list(payload || {})
      return ok(data, '获取成功')
    } catch (e) {
      return fail(`获取文档列表失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('getDocument', (payload: { id: number }): RpcResponse => {
    try {
      const data = documentRepo.findById(payload.id)
      if (!data) return fail('文档不存在')
      return ok(data)
    } catch (e) {
      return fail(`获取文档失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('updateDocument', (payload: {
    id: number
    title?: string
    content?: string
    isStarred?: boolean
    knowledgeId?: number | null
  }): RpcResponse => {
    try {
      const success = documentRepo.update(payload.id, payload)
      return success ? ok(null, '保存成功') : fail('文档不存在')
    } catch (e) {
      return fail(`保存文档失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('toggleStar', (payload: { id: number }): RpcResponse => {
    try {
      const success = documentRepo.toggleStar(payload.id)
      return success ? ok(null, '收藏状态已切换') : fail('文档不存在')
    } catch (e) {
      return fail(`切换收藏失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('deleteDocument', (payload: { id: number }): RpcResponse => {
    try {
      const success = documentRepo.remove(payload.id)
      return success ? ok(null, '文档已删除') : fail('文档不存在')
    } catch (e) {
      return fail(`删除文档失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('getRecentDocuments', (payload?: { limit?: number }): RpcResponse => {
    try {
      const data = documentRepo.recentlyEdited(payload?.limit ?? 10)
      return ok(data, '获取成功')
    } catch (e) {
      return fail(`获取最近文档失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('saveExportFile', async (payload: {
    content: string
    defaultName: string
    extension: Exclude<ExportExtension, 'pdf'>
  }): Promise<RpcResponse> => {
    try {
      const data = await saveExportFile(payload)
      return ok(data)
    } catch (e) {
      return fail(`导出失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('exportPdf', async (payload: {
    html: string
    defaultName: string
  }): Promise<RpcResponse> => {
    try {
      const data = await exportPdf(payload)
      return ok(data)
    } catch (e) {
      return fail(`导出 PDF 失败: ${(e as Error).message}`)
    }
  }),

  new EventRoute('uploadEditorImage', async (payload: UploadImagePayload): Promise<RpcResponse> => {
    try {
      const data = await uploadEditorImage(payload)
      return ok(data)
    } catch (e) {
      return fail((e as Error).message)
    }
  }),
]

// 汇总导出
export const routers: EventRoute[] = [...knowledgeRouters, ...documentRouters]
