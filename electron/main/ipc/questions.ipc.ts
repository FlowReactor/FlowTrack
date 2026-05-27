import { ipcMain } from 'electron'
import { questionQueries } from '../db/queries/questions'

export function registerQuestionHandlers() {
  ipcMain.handle('questions:listByProject', (_e, projectId: string) =>
    questionQueries.listByProject(projectId))
  ipcMain.handle('questions:create', (_e, input) =>
    questionQueries.create(input))
  ipcMain.handle('questions:update', (_e, input) =>
    questionQueries.update(input))
  ipcMain.handle('questions:answer', (_e, id: string, answer: string) =>
    questionQueries.answer(id, answer))
  ipcMain.handle('questions:promoteAnswer', (_e, id: string, projectId: string) =>
    questionQueries.promoteAnswer(id, projectId))
  ipcMain.handle('questions:delete', (_e, id: string) =>
    questionQueries.delete(id))
}
