import { ipcMain } from 'electron'
import { clientQueries } from '../db/queries/clients'

export function registerClientHandlers() {
  ipcMain.handle('clients:list', () => clientQueries.listAll())
  ipcMain.handle('clients:get', (_e, id: string) => clientQueries.getById(id))
  ipcMain.handle('clients:create', (_e, input) => clientQueries.create(input))
  ipcMain.handle('clients:update', (_e, input) => clientQueries.update(input))
  ipcMain.handle('clients:archive', (_e, id: string) => clientQueries.archive(id))
  ipcMain.handle('clients:delete', (_e, id: string) => clientQueries.delete(id))
}
