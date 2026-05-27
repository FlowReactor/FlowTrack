import fs from 'node:fs'
import { app, dialog, ipcMain } from 'electron'
import { getDbPath } from '../db/index'

export function registerSystemHandlers() {
  ipcMain.handle('system:getAppVersion', () => app.getVersion())

  ipcMain.handle('system:getDbPath', () => getDbPath())

  ipcMain.handle('system:exportDb', async () => {
    const { filePath, canceled } = await dialog.showSaveDialog({
      defaultPath: `flowtrack-backup-${Date.now()}.db`,
      filters: [{ name: 'SQLite Database', extensions: ['db'] }],
    })
    if (!canceled && filePath)
      fs.copyFileSync(getDbPath(), filePath)
  })

  ipcMain.handle('system:importDb', async () => {
    const { filePaths, canceled } = await dialog.showOpenDialog({
      filters: [{ name: 'SQLite Database', extensions: ['db'] }],
      properties: ['openFile'],
    })
    if (!canceled && filePaths[0]) {
      fs.copyFileSync(filePaths[0], getDbPath())
      app.relaunch()
      app.exit(0)
    }
  })
}
