import { ipcMain } from 'electron'
import { dropdownQueries, labelQueries } from '../db/queries/customization'

export function registerCustomizationHandlers() {
  ipcMain.handle('labels:list', () => labelQueries.listAll())
  ipcMain.handle('labels:create', (_e, input) => labelQueries.create(input))
  ipcMain.handle('labels:update', (_e, input) => labelQueries.update(input))
  ipcMain.handle('labels:delete', (_e, id: string) => labelQueries.delete(id))

  ipcMain.handle('dropdowns:listByField', (_e, field: string) => dropdownQueries.listByField(field))
  ipcMain.handle('dropdowns:create', (_e, input) => dropdownQueries.create(input))
  ipcMain.handle('dropdowns:reorder', (_e, field: string, orderedIds: string[]) => dropdownQueries.reorder(field, orderedIds))
  ipcMain.handle('dropdowns:delete', (_e, id: string) => dropdownQueries.delete(id))
}
