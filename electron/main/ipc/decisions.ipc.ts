import { ipcMain } from 'electron'
import { decisionQueries } from '../db/queries/decisions'

export function registerDecisionHandlers() {
  ipcMain.handle('decisions:listByEntity', (_e, entityType: string, entityId: string) => decisionQueries.listByEntity(entityType, entityId))
  ipcMain.handle('decisions:create', (_e, input) => decisionQueries.create(input))
  ipcMain.handle('decisions:update', (_e, input) => decisionQueries.update(input))
  ipcMain.handle('decisions:delete', (_e, id: string) => decisionQueries.delete(id))
}
