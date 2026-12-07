import { app, BrowserWindow, dialog } from 'electron'
import { mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'

export type ExportExtension = 'html' | 'md' | 'txt' | 'pdf'

const FILTERS: Record<ExportExtension, { name: string; extensions: string[] }> = {
  html: { name: 'HTML', extensions: ['html'] },
  md: { name: 'Markdown', extensions: ['md'] },
  txt: { name: '纯文本', extensions: ['txt'] },
  pdf: { name: 'PDF', extensions: ['pdf'] },
}

function safeBaseName(name: string): string {
  const cleaned = name
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .replace(/[. ]+$/g, '')
    .trim()
  return (cleaned || '未命名文档').slice(0, 80)
}

function defaultSavePath(name: string, extension: ExportExtension): string {
  const base = safeBaseName(name.replace(new RegExp(`\\.${extension}$`, 'i'), ''))
  return join(app.getPath('documents'), `${base}.${extension}`)
}

export async function saveExportFile(payload: {
  content: string
  defaultName: string
  extension: Exclude<ExportExtension, 'pdf'>
}): Promise<{ canceled: true } | { canceled: false; filePath: string }> {
  if (typeof payload.content !== 'string') {
    throw new Error('导出内容无效')
  }
  const extension = payload.extension
  if (extension !== 'html' && extension !== 'md' && extension !== 'txt') {
    throw new Error('不支持的导出格式')
  }

  const { canceled, filePath } = await dialog.showSaveDialog({
    title: '导出文档',
    defaultPath: defaultSavePath(payload.defaultName || '未命名文档', extension),
    filters: [FILTERS[extension]],
  })
  if (canceled || !filePath) return { canceled: true }

  await writeFile(filePath, payload.content, 'utf8')
  return { canceled: false, filePath }
}

export async function exportPdf(payload: {
  html: string
  defaultName: string
}): Promise<{ canceled: true } | { canceled: false; filePath: string }> {
  if (typeof payload.html !== 'string' || !payload.html.trim()) {
    throw new Error('没有可导出的内容')
  }

  const parent = BrowserWindow.getAllWindows().find((win) => !win.isDestroyed() && win.isVisible())
  const preview = new BrowserWindow({
    show: false,
    parent,
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
    },
  })
  const dir = await mkdtemp(join(tmpdir(), 'nb-export-'))
  const htmlPath = join(dir, 'export.html')

  try {
    await writeFile(htmlPath, payload.html, 'utf8')
    await preview.loadFile(htmlPath)
    await Promise.race([
      preview.webContents.executeJavaScript(
        `Promise.all(Array.from(document.images).map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => { img.onload = resolve; img.onerror = resolve })))`,
        true
      ),
      new Promise((resolve) => setTimeout(resolve, 8000)),
    ])

    const pdf = await preview.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
    })
    if (!preview.isDestroyed()) preview.destroy()

    const { canceled, filePath } = await dialog.showSaveDialog({
      title: '导出 PDF',
      defaultPath: defaultSavePath(payload.defaultName || '未命名文档', 'pdf'),
      filters: [FILTERS.pdf],
    })
    if (canceled || !filePath) return { canceled: true }

    await writeFile(filePath, pdf)
    return { canceled: false, filePath }
  } finally {
    if (!preview.isDestroyed()) preview.destroy()
    await rm(dir, { recursive: true, force: true })
  }
}
