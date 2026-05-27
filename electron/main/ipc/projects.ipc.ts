import { dialog, ipcMain } from 'electron'
import { projectQueries } from '../db/queries/projects'

export function registerProjectHandlers() {
  ipcMain.handle('projects:pickRootFolder', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openDirectory'], title: 'Select Project Root Folder' })
    return result.canceled ? null : result.filePaths[0]
  })
  ipcMain.handle('projects:list', () => projectQueries.listAll())
  ipcMain.handle('projects:listByClient', (_e, clientId: string) => projectQueries.listByClient(clientId))
  ipcMain.handle('projects:get', (_e, id: string) => projectQueries.getById(id))
  ipcMain.handle('projects:create', (_e, input) => projectQueries.create(input))
  ipcMain.handle('projects:update', (_e, input) => projectQueries.update(input))
  ipcMain.handle('projects:setMode', (_e, id: string, mode) => projectQueries.setMode(id, mode))
  ipcMain.handle('projects:archive', (_e, id: string) => projectQueries.archive(id))
  ipcMain.handle('projects:delete', (_e, id: string) => projectQueries.delete(id))
}
