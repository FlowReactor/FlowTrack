import { ipcMain } from 'electron'
import { breakdownItemQueries } from '../db/queries/breakdown_items'

export function registerBreakdownItemHandlers() {
  ipcMain.handle('breakdownItems:listByRequirement', (_e, requirementId: string) =>
    breakdownItemQueries.listByRequirement(requirementId))
  ipcMain.handle('breakdownItems:create', (_e, input) =>
    breakdownItemQueries.create(input))
  ipcMain.handle('breakdownItems:update', (_e, input) =>
    breakdownItemQueries.update(input))
  ipcMain.handle('breakdownItems:check', (_e, id: string, isChecked: boolean) =>
    breakdownItemQueries.check(id, isChecked))
  ipcMain.handle('breakdownItems:promote', (_e, id: string, projectId: string) =>
    breakdownItemQueries.promote(id, projectId))
  ipcMain.handle('breakdownItems:reorder', (_e, requirementId: string, orderedIds: string[]) =>
    breakdownItemQueries.reorder(requirementId, orderedIds))
  ipcMain.handle('breakdownItems:delete', (_e, id: string) =>
    breakdownItemQueries.delete(id))
}
