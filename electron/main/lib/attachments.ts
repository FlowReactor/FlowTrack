import { Buffer } from 'node:buffer'
import fs from 'node:fs'
import path from 'node:path'
import { app, net } from 'electron'
import { nanoid } from 'nanoid'

export function copyAttachmentToStorage(sourcePath: string, entityType: string, entityId: string): { filePath: string, sizeBytes: number } {
  const ext = path.extname(sourcePath)
  const filename = `${nanoid()}${ext}`
  const relDir = path.join('attachments', entityType, entityId)
  const absDir = path.join(app.getPath('userData'), relDir)
  fs.mkdirSync(absDir, { recursive: true })
  const absTarget = path.join(absDir, filename)
  fs.copyFileSync(sourcePath, absTarget)
  const sizeBytes = fs.statSync(absTarget).size
  return { filePath: path.join(relDir, filename), sizeBytes }
}

export function resolveAttachmentPath(filePath: string): string {
  return path.join(app.getPath('userData'), filePath)
}

export function writeBufferToStorage(buffer: Buffer, ext: string, entityType: string, entityId: string): { filePath: string, sizeBytes: number } {
  const filename = `${nanoid()}${ext}`
  const relDir = path.join('attachments', entityType, entityId)
  const absDir = path.join(app.getPath('userData'), relDir)
  fs.mkdirSync(absDir, { recursive: true })
  const absTarget = path.join(absDir, filename)
  fs.writeFileSync(absTarget, buffer)
  return { filePath: path.join(relDir, filename), sizeBytes: buffer.byteLength }
}

const MIME_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/bmp': '.bmp',
  'image/tiff': '.tiff',
}

export async function fetchUrlToStorage(url: string, entityType: string, entityId: string): Promise<{ filePath: string, sizeBytes: number, mimeType: string, name: string }> {
  const response = await net.fetch(url)
  if (!response.ok)
    throw new Error(`HTTP ${response.status} fetching ${url}`)
  const contentType = response.headers.get('content-type') ?? 'image/png'
  const mimeType = contentType.split(';')[0].trim()
  const ext = MIME_EXT[mimeType] ?? path.extname(new URL(url).pathname) ?? '.png'
  const name = path.basename(new URL(url).pathname).split('?')[0] || `screenshot-${Date.now()}${ext}`
  const buffer = Buffer.from(await response.arrayBuffer())
  const stored = writeBufferToStorage(buffer, ext, entityType, entityId)
  return { ...stored, mimeType, name }
}

export function deleteAttachmentFile(filePath: string): void {
  const abs = resolveAttachmentPath(filePath)
  if (fs.existsSync(abs))
    fs.unlinkSync(abs)
}
