import TurndownService from 'turndown'
import { gfm } from 'turndown-plugin-gfm'

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
})
turndown.use(gfm)

export function safeExportName(title: string, extension: string): string {
  const cleaned = (title || '未命名文档')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .replace(/[. ]+$/g, '')
    .trim()
  const base = (cleaned || '未命名文档').slice(0, 80)
  return `${base}.${extension}`
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function stripScripts(html: string): string {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
}

export function wrapDocumentHtml(title: string, html: string): string {
  const safeTitle = escapeHtml(title || '未命名文档')
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>${safeTitle}</title>
<style>
  body { font-family: "PingFang SC", "Microsoft YaHei", sans-serif; max-width: 800px; margin: 40px auto; padding: 0 24px; color: #222; line-height: 1.7; }
  img { max-width: 100%; height: auto; }
  pre { background: #f6f8fa; padding: 12px 14px; overflow: auto; border-radius: 8px; }
  code { font-family: Consolas, "Courier New", monospace; }
  table { border-collapse: collapse; width: 100%; }
  td, th { border: 1px solid #ddd; padding: 6px 10px; }
  blockquote { margin: 0; padding-left: 12px; border-left: 3px solid #ddd; color: #555; }
</style>
</head>
<body>
<h1>${safeTitle}</h1>
${stripScripts(html || '')}
</body>
</html>
`
}

export function htmlToMarkdown(title: string, html: string): string {
  const body = turndown.turndown(stripScripts(html || ''))
  return `# ${title || '未命名文档'}\n\n${body}`.trim() + '\n'
}

export function htmlToText(title: string, html: string): string {
  const withBreaks = stripScripts(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote|pre)>/gi, '\n')
  const doc = new DOMParser().parseFromString(withBreaks, 'text/html')
  const body = (doc.body.textContent || '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return `${title || '未命名文档'}\n\n${body}\n`
}
