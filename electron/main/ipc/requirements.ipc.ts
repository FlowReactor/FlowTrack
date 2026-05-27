import { ipcMain } from 'electron'
import { requirementQueries } from '../db/queries/requirements'

export function registerRequirementHandlers() {
  ipcMain.handle('requirements:listByProject', (_e, projectId: string) => requirementQueries.listByProject(projectId))
  ipcMain.handle('requirements:get', (_e, id: string) => requirementQueries.getById(id))
  ipcMain.handle('requirements:create', (_e, input) => requirementQueries.create(input))
  ipcMain.handle('requirements:update', (_e, input) => requirementQueries.update(input))
  ipcMain.handle('requirements:reorder', (_e, projectId: string, orderedIds: string[]) => requirementQueries.reorder(projectId, orderedIds))
  ipcMain.handle('requirements:delete', (_e, id: string) => requirementQueries.delete(id))
}
