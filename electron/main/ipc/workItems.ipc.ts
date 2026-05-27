import type { DeliveryStatus } from '@shared/types'
import { eq } from 'drizzle-orm'
import { ipcMain } from 'electron'
import { getDb } from '../db/index'
import { workItemEventQueries } from '../db/queries/workItemEvents'
import { workItemQueries } from '../db/queries/workItems'
import { workItems } from '../db/schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export function registerWorkItemHandlers() {
  ipcMain.handle('workItems:listByProject', (_e, projectId: string) => workItemQueries.listByProject(projectId))
  ipcMain.handle('workItems:listByRequirement', (_e, requirementId: string) => workItemQueries.listByRequirement(requirementId))
  ipcMain.handle('workItems:listByMilestone', (_e, milestoneId: string) => workItemQueries.listByMilestone(milestoneId))
  ipcMain.handle('workItems:get', (_e, id: string) => workItemQueries.getById(id))

  ipcMain.handle('workItems:create', (_e, input) => {
    const item = workItemQueries.create(input)
    workItemEventQueries.create({ workItemId: item.id, type: 'created' })
    return item
  })

  ipcMain.handle('workItems:update', (_e, input) => {
    const before = workItemQueries.getById(input.id)
    const updated = workItemQueries.update(input)
    if (before && input.status != null && input.status !== before.status) {
      workItemEventQueries.create({ workItemId: input.id, type: 'status_changed', fromValue: before.status, toValue: input.status })
    }
    if (before && input.deliveryStatus != null && input.deliveryStatus !== before.deliveryStatus) {
      workItemEventQueries.create({ workItemId: input.id, type: 'delivery_changed', fromValue: before.deliveryStatus, toValue: input.deliveryStatus })
    }
    return updated
  })

  ipcMain.handle('workItems:moveStatus', (_e, id: string, status, sortOrder: number) => {
    const before = workItemQueries.getById(id)
    workItemQueries.moveStatus(id, status, sortOrder)
    if (before && before.status !== status) {
      workItemEventQueries.create({ workItemId: id, type: 'status_changed', fromValue: before.status, toValue: status })
    }
  })

  ipcMain.handle('workItems:reorder', (_e, projectId: string, status, orderedIds: string[]) =>
    workItemQueries.reorder(projectId, status, orderedIds))

  ipcMain.handle('workItems:bulkSetDelivery', (_e, ids: string[], deliveryStatus: DeliveryStatus) => {
    if (ids.length === 0)
      return
    const db = getDb()
    db.transaction(() => {
      for (const id of ids) {
        const before = workItemQueries.getById(id)
        db.update(workItems).set({ deliveryStatus, updatedAt: now() }).where(eq(workItems.id, id)).run()
        if (before && before.deliveryStatus !== deliveryStatus) {
          workItemEventQueries.create({ workItemId: id, type: 'delivery_changed', fromValue: before.deliveryStatus, toValue: deliveryStatus })
        }
      }
    })
  })

  ipcMain.handle('workItems:delete', (_e, id: string) => workItemQueries.delete(id))
}
