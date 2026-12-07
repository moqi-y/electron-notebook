/**
 * IPC 通信工具
 *
 * 📚 知识点（主进程 ↔ 渲染端学习向）：
 * - 渲染端能用的"桥"是 preload 通过 contextBridge 暴露的对象。
 *   window.electron.ipcRenderer 是 @electron-toolkit/preload 暴露的 ElectronAPI。
 * - 主进程统一入口是 `call-main`，payload 形状是 { name, payload }。
 * - 主进程返回结构有两层：
 *     ① ipcMain.handle 这一层：{ success, data: <路由返回值> }
 *     ② 路由返回的 RpcResponse：{ status, data?, message? }
 *   所以渲染端要拆两层。
 * - 类型 RpcResponse 跟主进程 src/main/database/types.ts 里的是同一份契约，
 *   两边都用手写保持一致。改一边记得改另一边。
 */

import type { KnowledgeDTO, DocumentDTO } from './types'

// 跟主进程 src/main/database/types.ts 里的 RpcResponse 保持一致
type RpcResponse<T> =
  | { status: 'success'; message?: string; data: T }
  | { status: 'error'; message: string }

type IpcEnvelope<T> = { success: true; data: T } | { success: false; error: string }

export type IpcResult<T> = { ok: true; data: T } | { ok: false; message: string }

/**
 * 调用主进程 RPC
 * @param name 路由名（和 main/router/router.template.ts 里 new EventRoute 的第一个参数一致）
 * @param payload 业务参数
 */
export async function callMain<T = unknown>(
  name: string,
  payload?: unknown
): Promise<IpcResult<T>> {
  try {
    const envelope = (await window.electron.ipcRenderer.invoke('call-main', {
      name,
      payload,
    })) as IpcEnvelope<RpcResponse<T>>

    if (!envelope.success) {
      return { ok: false, message: envelope.error }
    }

    const rpc = envelope.data
    if (rpc.status === 'success') {
      return { ok: true, data: rpc.data as T }
    } else {
      return { ok: false, message: rpc.message }
    }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) }
  }
}

// ============================================================
// 业务 API（基于 callMain 的薄封装，渲染端其他地方都调这里）
// ============================================================

export const api = {
  // ---- 知识库 ----
  createKnowledge: (payload: { name: string; description?: string; icon?: string }) =>
    callMain<KnowledgeDTO>('createKnowledge', payload),
  getKnowledgeList: () => callMain<KnowledgeDTO[]>('getKnowledgeList'),
  getKnowledge: (id: number) => callMain<KnowledgeDTO>('getKnowledge', { id }),
  updateKnowledge: (payload: { id: number; name?: string; description?: string }) =>
    callMain('updateKnowledge', payload),
  deleteKnowledge: (id: number) => callMain('deleteKnowledge', { id }),

  // ---- 文档/小记 ----
  createDocument: (payload?: {
    title?: string
    content?: string
    knowledgeId?: number | null
  }) => callMain<DocumentDTO>('createDocument', payload),
  getDocuments: (filter?: {
    knowledgeId?: number | null
    isStarred?: boolean
    keyword?: string
  }) => callMain<DocumentDTO[]>('getDocuments', filter),
  getDocument: (id: number) => callMain<DocumentDTO>('getDocument', { id }),
  updateDocument: (payload: {
    id: number
    title?: string
    content?: string
    isStarred?: boolean
    knowledgeId?: number | null
  }) => callMain('updateDocument', payload),
  toggleStar: (id: number) => callMain('toggleStar', { id }),
  deleteDocument: (id: number) => callMain('deleteDocument', { id }),
  getRecentDocuments: (limit = 10) =>
    callMain<DocumentDTO[]>('getRecentDocuments', { limit }),

  saveExportFile: (payload: {
    content: string
    defaultName: string
    extension: 'html' | 'md' | 'txt'
  }) => callMain<{ canceled: boolean; filePath?: string }>('saveExportFile', payload),

  exportPdf: (payload: { html: string; defaultName: string }) =>
    callMain<{ canceled: boolean; filePath?: string }>('exportPdf', payload),

  uploadEditorImage: (payload: {
    url: string
    fieldName: string
    headers: Record<string, string>
    fields: Record<string, string>
    fileName: string
    mimeType: string
    dataBase64: string
    responseUrlPath: string
  }) => callMain<{ url: string }>('uploadEditorImage', payload),
}
