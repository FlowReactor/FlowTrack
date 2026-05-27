import { ipcMain } from 'electron'
import { workItemEventQueries } from '../db/queries/workItemEvents'

export function registerWorkItemEventHandlers() {
  ipcMain.handle('workItemEvents:listByItem', (_e, workItemId: string) =>
    workItemEventQueries.listByItem(workItemId))
}
