const STORAGE_KEY = 'nb-editor-settings'

export const BASE64_LIMIT_MAX_KB = 10240

export interface EditorSettings {
  base64LimitKb: number
  uploadUrl: string
  fieldName: string
  headersText: string
  fieldsText: string
  responseUrlPath: string
}

export const DEFAULT_EDITOR_SETTINGS: EditorSettings = {
  base64LimitKb: 512,
  uploadUrl: '',
  fieldName: 'file',
  headersText: '',
  fieldsText: '',
  responseUrlPath: '',
}

const listeners = new Set<() => void>()

function clampKb(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return DEFAULT_EDITOR_SETTINGS.base64LimitKb
  return Math.min(BASE64_LIMIT_MAX_KB, Math.max(0, Math.round(n)))
}

export function loadEditorSettings(): EditorSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_EDITOR_SETTINGS }
    const parsed = JSON.parse(raw) as Partial<EditorSettings>
    return {
      base64LimitKb: clampKb(parsed.base64LimitKb),
      uploadUrl: typeof parsed.uploadUrl === 'string' ? parsed.uploadUrl : '',
      fieldName: typeof parsed.fieldName === 'string' && parsed.fieldName.trim()
        ? parsed.fieldName.trim()
        : 'file',
      headersText: typeof parsed.headersText === 'string' ? parsed.headersText : '',
      fieldsText: typeof parsed.fieldsText === 'string' ? parsed.fieldsText : '',
      responseUrlPath: typeof parsed.responseUrlPath === 'string' ? parsed.responseUrlPath.trim() : '',
    }
  } catch {
    return { ...DEFAULT_EDITOR_SETTINGS }
  }
}

export function saveEditorSettings(settings: EditorSettings): void {
  const next: EditorSettings = {
    base64LimitKb: clampKb(settings.base64LimitKb),
    uploadUrl: settings.uploadUrl.trim(),
    fieldName: settings.fieldName.trim() || 'file',
    headersText: settings.headersText,
    fieldsText: settings.fieldsText,
    responseUrlPath: settings.responseUrlPath.trim(),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  listeners.forEach((listener) => listener())
}

export function onEditorSettingsChange(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function parseHeaderLines(text: string): Record<string, string> {
  const headers: Record<string, string> = {}
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const index = line.indexOf(':')
    if (index <= 0) throw new Error(`请求头格式不对：${line}`)
    const key = line.slice(0, index).trim()
    const value = line.slice(index + 1).trim()
    if (!key || /^content-type$/i.test(key)) continue
    headers[key] = value
  }
  return headers
}

export function parseFieldLines(text: string): Record<string, string> {
  const fields: Record<string, string> = {}
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const index = line.indexOf('=')
    if (index <= 0) throw new Error(`表单字段格式不对：${line}`)
    const key = line.slice(0, index).trim()
    if (!key) throw new Error(`表单字段格式不对：${line}`)
    fields[key] = line.slice(index + 1).trim()
  }
  return fields
}
