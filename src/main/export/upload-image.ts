const MAX_IMAGE_BYTES = 20 * 1024 * 1024

export interface UploadImagePayload {
  url: string
  fieldName?: string
  headers?: Record<string, string>
  fields?: Record<string, string>
  fileName?: string
  mimeType?: string
  dataBase64: string
  responseUrlPath?: string
}

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function readPath(data: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((current, key) => {
    if (!key) return current
    if (current && typeof current === 'object' && key in current) {
      return (current as Record<string, unknown>)[key]
    }
    return undefined
  }, data)
}

function resolveImageUrl(uploadUrl: string, value: string): string {
  if (/^https?:\/\//i.test(value)) return value
  if (value.startsWith('//')) {
    const protocol = new URL(uploadUrl).protocol
    return `${protocol}${value}`
  }
  return new URL(value, uploadUrl).href
}

function pickImageUrl(body: string, uploadUrl: string, path: string): string {
  const trimmed = body.trim()
  if (!trimmed) throw new Error('图床没有返回内容')

  if (!path && /^https?:\/\//i.test(trimmed)) return trimmed

  let json: unknown
  try {
    json = JSON.parse(trimmed)
  } catch {
    if (/^https?:\/\//i.test(trimmed)) return trimmed
    throw new Error('图床返回的不是 JSON，也不是图片地址')
  }

  if (!path) {
    if (typeof json === 'string' && json.trim()) return resolveImageUrl(uploadUrl, json.trim())
    throw new Error('请在设置里填写图片地址在返回 JSON 中的路径')
  }

  const found = readPath(json, path)
  if (typeof found !== 'string' || !found.trim()) {
    throw new Error(`没有在返回结果的 ${path} 找到图片地址`)
  }
  return resolveImageUrl(uploadUrl, found.trim())
}

export async function uploadEditorImage(payload: UploadImagePayload): Promise<{ url: string }> {
  const uploadUrl = payload.url?.trim()
  if (!uploadUrl || !isHttpUrl(uploadUrl)) {
    throw new Error('上传地址只允许 http 或 https')
  }
  if (typeof payload.dataBase64 !== 'string' || !payload.dataBase64) {
    throw new Error('图片内容无效')
  }

  const bytes = Buffer.from(payload.dataBase64, 'base64')
  if (bytes.length === 0) throw new Error('图片内容无效')
  if (bytes.length > MAX_IMAGE_BYTES) throw new Error('图片不能超过 20MB')

  const form = new FormData()
  const fieldName = payload.fieldName?.trim() || 'file'
  const file = new File([bytes], payload.fileName?.trim() || 'image.png', {
    type: payload.mimeType?.trim() || 'application/octet-stream',
  })
  form.append(fieldName, file)

  for (const [key, value] of Object.entries(payload.fields || {})) {
    if (key.trim()) form.append(key.trim(), String(value))
  }

  const headers = new Headers()
  for (const [key, value] of Object.entries(payload.headers || {})) {
    if (!key.trim() || /^content-type$/i.test(key)) continue
    headers.set(key.trim(), String(value))
  }

  let response: Response
  try {
    response = await fetch(uploadUrl, {
      method: 'POST',
      headers,
      body: form,
      signal: AbortSignal.timeout(30_000),
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new Error('上传超时，请检查图床地址')
    }
    throw new Error(`上传失败：${error instanceof Error ? error.message : String(error)}`)
  }

  const body = await response.text()
  if (!response.ok) {
    const detail = body.replace(/\s+/g, ' ').trim().slice(0, 180)
    throw new Error(detail ? `图床返回 ${response.status}：${detail}` : `图床返回 ${response.status}`)
  }

  const url = pickImageUrl(body, uploadUrl, payload.responseUrlPath?.trim() || '')
  if (!isHttpUrl(url)) throw new Error('图床返回的图片地址不是 http 或 https')
  return { url }
}
