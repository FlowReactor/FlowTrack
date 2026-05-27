import { ipcMain } from 'electron'
import { clientUpdateQueries } from '../db/queries/client_updates'

export function registerClientUpdateHandlers() {
  ipcMain.handle('clientUpdates:listByProject', (_e, projectId: string) => clientUpdateQueries.listByProject(projectId))
  ipcMain.handle('clientUpdates:create', (_e, input) => clientUpdateQueries.create(input))
  ipcMain.handle('clientUpdates:update', (_e, input) => clientUpdateQueries.update(input))
  ipcMain.handle('clientUpdates:markSent', (_e, id: string) => clientUpdateQueries.markSent(id))
  ipcMain.handle('clientUpdates:delete', (_e, id: string) => clientUpdateQueries.delete(id))
}
