import { ipcMain } from 'electron'
import { inboxQueries } from '../db/queries/feedback'

export function registerInboxHandlers() {
  ipcMain.handle('inbox:listByProject', (_e, projectId: string) => inboxQueries.listByProject(projectId))
  ipcMain.handle('inbox:create', (_e, input) => inboxQueries.create(input))
  ipcMain.handle('inbox:update', (_e, input) => inboxQueries.update(input))
  ipcMain.handle('inbox:convertToRequirement', (_e, id: string, projectId: string) => inboxQueries.convertToRequirement(id, projectId))
  ipcMain.handle('inbox:convertToWorkItem', (_e, id: string, projectId: string) => inboxQueries.convertToWorkItem(id, projectId))
  ipcMain.handle('inbox:askQuestion', (_e, id: string, projectId: string) => inboxQueries.askQuestion(id, projectId))
  ipcMain.handle('inbox:delete', (_e, id: string) => inboxQueries.delete(id))
}
