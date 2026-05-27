import { ipcMain, shell } from 'electron'
import { linkQueries } from '../db/queries/links'

export function registerLinkHandlers() {
  ipcMain.handle('links:listByEntity', (_e, entityType: string, entityId: string) => linkQueries.listByEntity(entityType, entityId))
  ipcMain.handle('links:create', (_e, input) => linkQueries.create(input))
  ipcMain.handle('links:delete', (_e, id: string) => linkQueries.delete(id))
  ipcMain.handle('links:openExternal', (_e, url: string) => shell.openExternal(url))
}
