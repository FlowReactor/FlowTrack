import { ipcMain } from 'electron'
import { contactQueries } from '../db/queries/contacts'

export function registerContactHandlers() {
  ipcMain.handle('contacts:listByClient', (_e, clientId: string) =>
    contactQueries.listByClient(clientId))
  ipcMain.handle('contacts:create', (_e, input) =>
    contactQueries.create(input))
  ipcMain.handle('contacts:update', (_e, input) =>
    contactQueries.update(input))
  ipcMain.handle('contacts:delete', (_e, id: string) =>
    contactQueries.delete(id))
}
