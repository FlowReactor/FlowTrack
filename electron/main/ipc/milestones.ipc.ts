import { ipcMain } from 'electron'
import { milestoneQueries } from '../db/queries/milestones'

export function registerMilestoneHandlers() {
  ipcMain.handle('milestones:listByProject', (_e, projectId: string) => milestoneQueries.listByProject(projectId))
  ipcMain.handle('milestones:get', (_e, id: string) => milestoneQueries.getById(id))
  ipcMain.handle('milestones:create', (_e, input) => milestoneQueries.create(input))
  ipcMain.handle('milestones:update', (_e, input) => milestoneQueries.update(input))
  ipcMain.handle('milestones:complete', (_e, id: string) => milestoneQueries.complete(id))
  ipcMain.handle('milestones:delete', (_e, id: string) => milestoneQueries.delete(id))
}
