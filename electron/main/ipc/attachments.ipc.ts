import { Buffer } from 'node:buffer'
import fs from 'node:fs'
import { dialog, ipcMain, shell } from 'electron'
import { attachmentQueries } from '../db/queries/attachments'
import { workItemEventQueries } from '../db/queries/workItemEvents'
import { copyAttachmentToStorage, deleteAttachmentFile, fetchUrlToStorage, resolveAttachmentPath, writeBufferToStorage } from '../lib/attachments'

function maybeAttachmentEvent(entityType: string, entityId: string) {
  if (entityType === 'work_item') {
    workItemEventQueries.create({ workItemId: entityId, type: 'attachment_added' })
  }
}

export function registerAttachmentHandlers() {
  ipcMain.handle('attachments:listByEntity', (_e, entityType: string, entityId: string) =>
    attachmentQueries.listByEntity(entityType, entityId))

  ipcMain.handle('attachments:save', async (_e, input) => {
    let filePath: string | undefined
    let sizeBytes: number | undefined
    if (input.sourcePath) {
      const result = copyAttachmentToStorage(input.sourcePath, input.entityType, input.entityId)
      filePath = result.filePath
      sizeBytes = result.sizeBytes
    }
    return attachmentQueries.create({ ...input, filePath, sizeBytes })
  })

  ipcMain.handle('attachments:delete', async (_e, id: string) => {
    const attachment = attachmentQueries.getById(id)
    if (attachment?.filePath)
      deleteAttachmentFile(attachment.filePath)
    attachmentQueries.delete(id)
  })

  ipcMain.handle('attachments:openFile', async (_e, id: string) => {
    const attachment = attachmentQueries.getById(id)
    if (attachment?.filePath)
      await shell.openPath(resolveAttachmentPath(attachment.filePath))
  })

  ipcMain.handle('attachments:saveFromUrl', async (_e, input: { entityType: string, entityId: string, url: string }) => {
    const { filePath, sizeBytes, mimeType, name } = await fetchUrlToStorage(input.url, input.entityType, input.entityId)
    const result = attachmentQueries.create({ entityType: input.entityType, entityId: input.entityId, type: 'screenshot', name, mimeType, filePath, sizeBytes })
    maybeAttachmentEvent(input.entityType, input.entityId)
    return result
  })

  ipcMain.handle('attachments:saveBuffer', async (_e, input: { entityType: string, entityId: string, name: string, data: string, mimeType: string }) => {
    const buffer = Buffer.from(input.data, 'base64')
    const ext = input.mimeType === 'image/png' ? '.png' : input.mimeType === 'image/jpeg' ? '.jpg' : input.mimeType === 'image/gif' ? '.gif' : input.mimeType === 'image/webp' ? '.webp' : '.bin'
    const { filePath, sizeBytes } = writeBufferToStorage(buffer, ext, input.entityType, input.entityId)
    const result = attachmentQueries.create({ entityType: input.entityType, entityId: input.entityId, type: 'screenshot', name: input.name, mimeType: input.mimeType, filePath, sizeBytes })
    maybeAttachmentEvent(input.entityType, input.entityId)
    return result
  })

  ipcMain.handle('attachments:getDataUrl', (_e, id: string) => {
    const attachment = attachmentQueries.getById(id)
    if (!attachment?.filePath)
      return null
    const abs = resolveAttachmentPath(attachment.filePath)
    if (!fs.existsSync(abs))
      return null
    const data = fs.readFileSync(abs).toString('base64')
    return `data:${attachment.mimeType ?? 'image/png'};base64,${data}`
  })

  ipcMain.handle('attachments:pickFile', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openFile'] })
    return result.canceled ? null : result.filePaths[0]
  })
}
