import { ipcMain } from 'electron'
import { snippetQueries } from '../db/queries/snippets'

export function registerSnippetHandlers() {
  ipcMain.handle('snippets:listByEntity', (_e, entityType: string, entityId: string) => snippetQueries.listByEntity(entityType, entityId))
  ipcMain.handle('snippets:create', (_e, input) => snippetQueries.create(input))
  ipcMain.handle('snippets:update', (_e, input) => snippetQueries.update(input))
  ipcMain.handle('snippets:delete', (_e, id: string) => snippetQueries.delete(id))
}
